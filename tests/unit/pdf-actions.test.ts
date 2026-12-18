import {
  degrees,
  PDFDocument,
  PDFName,
  PDFRawStream,
  decodePDFRawStream,
  PDFArray,
} from "pdf-lib";
import { it, expect, vi } from "vitest";
import { pageLimit, pdfByteLimit } from "@/lib/pdf-pages";
import { pageGroups } from "@/lib/pdf-ranges";
import { splitPdf } from "@/lib/split-pdf";
import { inkBounds, inkPath, signatureBox } from "@/lib/signature";
import { inkTransform, signPdf } from "@/lib/sign-pdf";
const signal = new AbortController().signal;
const view = { box: [10, 20, 210, 320], rotation: 90 };
const position = { x: 0, y: 0, size: 50 };
const strokes = [
  [
    { x: 2, y: 3 },
    { x: 21, y: 30 },
  ],
  [{ x: 50, y: 20 }],
];
const path = inkPath(strokes);
const bounds = inkBounds(strokes)!;
async function sample(count: number) {
  const doc = await PDFDocument.create();
  for (let n = 1; n <= count; n++) {
    const page = doc.addPage([220 + n, 360]);
    page.setCropBox(10, 20, 200, 300);
    if (n === 2) page.setRotation(degrees(90));
    page.node.set(
      PDFName.of("Contents"),
      doc.context.register(doc.context.stream("BT (Page-" + n + ") Tj ET")),
    );
  }
  return doc;
}
async function save(doc: PDFDocument) {
  return new File([(await doc.save()).slice()], "source.pdf", {
    type: "application/pdf",
  });
}
it("groups one-based pages and rejects ambiguous, overlapping or missing pages", () => {
  expect(pageGroups("3, 1 – 2, 4-5", 5)).toEqual([[3], [1, 2], [4, 5]]);
  for (const input of [
    "",
    ",1",
    "1,",
    "0",
    "2-1",
    "1 2",
    "1.5",
    "1-3,2",
    "1,1",
    "1-4",
    "4",
    "1---2",
    "1e2",
    "a",
  ])
    expect(pageGroups(input, 3), input).toBeUndefined();
  for (const count of [0, 1.5, 21])
    expect(pageGroups("1", count)).toBeUndefined();
});
it("reads a split source once and preserves text, order and rotation while excluding other pages", async () => {
  const input = await save(await sample(pageLimit));
  const read = vi.spyOn(input, "arrayBuffer");
  const results = await splitPdf(input, "20,1-2", signal);
  if (typeof results === "string") throw Error(results);
  expect(read).toHaveBeenCalledOnce();
  expect(results.map((r) => r.file.name)).toEqual([
    "pages-20.pdf",
    "pages-1-2.pdf",
  ]);
  for (const [i, { file, count }] of results.entries()) {
    const bytes = await file.arrayBuffer();
    expect(file.type).toBe("application/pdf");
    expect(file.size).toBe(bytes.byteLength);
    expect(Buffer.from(bytes).toString("latin1")).not.toContain("Page-3");
    const pages = (await PDFDocument.load(bytes)).getPages();
    expect(count).toBe(i + 1);
    expect(pages).toHaveLength(count);
    expect(
      pages.map((p) => (p.node.Contents() as PDFRawStream).getContentsString()),
    ).toEqual((i ? [1, 2] : [20]).map((n) => "BT (Page-" + n + ") Tj ET"));
    expect(pages.at(-1)?.getRotation().angle).toBe(i ? 90 : 0);
  }
});
it("fails closed if a split would include data from a linked page", async () => {
  const doc = await sample(2);
  doc.getPage(0).node.addAnnot(
    doc.context.register(
      doc.context.obj({
        Type: "Annot",
        Subtype: "Link",
        Dest: [doc.getPage(1).ref, "Fit"],
      }),
    ),
  );
  expect(await splitPdf(await save(doc), "1", signal)).toBe("references");
});
it("rejects excessive pages, oversized files, invalid ranges, forms and existing signatures", async () => {
  const file = await save(await sample(2));
  Object.defineProperty(file, "size", {
    value: pdfByteLimit,
    configurable: true,
  });
  expect(await splitPdf(file, "2", signal)).toHaveLength(1);
  expect(await splitPdf(file, "3", signal)).toBe("ranges");
  Object.defineProperty(file, "size", { value: pdfByteLimit + 1 });
  expect(await splitPdf(file, "1", signal)).toBe("large");
  expect(await splitPdf(await save(await sample(21)), "1", signal)).toBe(
    "pages",
  );
  const doc = await sample(1);
  doc.getForm().createTextField("test");
  expect(await splitPdf(await save(doc), "1", signal)).toBe("form");
  doc.context.register(doc.context.obj({ Type: "Sig" }));
  expect(
    await signPdf(await save(doc), 1, view, strokes, position, signal),
  ).toBe("signed");
});
it("handles unreadable files and cancellation during processing", async () => {
  const file = new File(["bad"], "test.pdf");
  expect(await splitPdf(file, "1", signal)).toBe("invalid");
  expect(await signPdf(file, 1, view, strokes, position, signal)).toBe(
    "invalid",
  );
  const controller = new AbortController();
  const doc = await save(await sample(2));
  const data = await doc.arrayBuffer();
  vi.spyOn(doc, "arrayBuffer").mockImplementation(async () => {
    controller.abort();
    return data;
  });
  await expect(splitPdf(doc, "1,2", controller.signal)).rejects.toMatchObject({
    name: "AbortError",
  });
  await expect(
    signPdf(doc, 1, view, strokes, position, controller.signal),
  ).rejects.toMatchObject({ name: "AbortError" });
});
it.each([
  [0, 10, 320],
  [90, 10, 20],
  [180, 210, 20],
  [270, 210, 320],
])(
  "maps the displayed origin through a %i degree rotation",
  (rotation, x, y) => {
    expect(inkTransform({ ...view, rotation }, position, bounds)).toMatchObject(
      {
        x,
        y,
      },
    );
  },
);
it("contains the ink on wide pages and rejects invalid transforms", () => {
  expect(path).toBe("M2 3L21 30 M50 20L50.01 20");
  const box = signatureBox({ x: 100, y: 100, size: 90 }, 8, bounds);
  expect(box.left + box.width).toBeCloseTo(1);
  expect(box.height).toBe(1);
  expect(
    inkTransform({ ...view, box: [0, 0, 0, 10] }, position, bounds),
  ).toBeUndefined();
  expect(
    inkTransform({ ...view, rotation: 45 }, position, bounds),
  ).toBeUndefined();
});
it("adds ink operators only on the chosen page without flattening or altering the input", async () => {
  const file = await save(await sample(2));
  expect(await signPdf(file, 3, view, strokes, position, signal)).toBe("pages");
  expect(await signPdf(file, 2, view, [], position, signal)).toBe("invalid");
  const result = await signPdf(file, 2, view, strokes, position, signal);
  if (typeof result === "string") throw Error(result);
  expect(result.count).toBe(2);
  const pages = (
    await PDFDocument.load(await result.file.arrayBuffer())
  ).getPages();
  expect(pages[0].node.Contents()).toBeInstanceOf(PDFRawStream);
  const content = pages[1].node.Contents() as PDFArray;
  const stream = content.lookup(content.size() - 1, PDFRawStream);
  const operators = new TextDecoder().decode(
    decodePDFRawStream(stream).decode(),
  );
  expect(operators).toContain("10 20 cm");
  expect(operators).toContain("4 4 m");
  expect(operators).toContain("23 31 l");
  expect(pages[1].getRotation().angle).toBe(90);
  expect(
    (await PDFDocument.load(await file.arrayBuffer()))
      .getPage(1)
      .node.Contents(),
  ).toBeInstanceOf(PDFRawStream);
});

it("stops when individually valid parts duplicate too much shared data", async () => {
  const doc = await sample(4);
  const shared = doc.context.register(
    doc.context.stream(new Uint8Array(pdfByteLimit / 4)),
  );
  for (const page of doc.getPages())
    page.node.set(PDFName.of("Contents"), shared);
  const input = await save(doc);
  expect(input.size).toBeLessThan(pdfByteLimit);
  expect(await splitPdf(input, "1,2,3,4", signal)).toBe("large");
});
