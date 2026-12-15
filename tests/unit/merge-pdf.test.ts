import { readFile } from "node:fs/promises";
import { degrees, PDFDocument, PDFName, PDFRawStream } from "pdf-lib";
import { expect, it, vi } from "vitest";
import { mergePdfs } from "../../src/lib/merge-pdf";
import { pageLimit, pdfByteLimit } from "../../src/lib/pdf-pages";

const signal = new AbortController().signal;
async function save(doc: PDFDocument) {
  return new File([(await doc.save()).slice()], "same.pdf", {
    type: "application/pdf",
  });
}
async function source(labels: string[]) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont("Helvetica");
  for (const label of labels) {
    const page = doc.addPage([200, 300]);
    page.node.setFontDictionary(PDFName.of("F1"), font.ref);
    page.setRotation(degrees(label === "third" ? 90 : 0));
    page.node.set(
      PDFName.of("Contents"),
      doc.context.register(
        doc.context.stream(`BT /F1 12 Tf 20 100 Td (${label}) Tj ET`),
      ),
    );
  }
  return doc;
}

it("interleaves same-named documents, keeping text operators and rotation without copying discarded pages", async () => {
  const a = await save(await source(["third", "discard", "first"]));
  const b = await save(await source(["second"]));
  const read = vi.spyOn(a, "arrayBuffer");
  const result = await mergePdfs(
    [
      { file: a, number: 3 },
      { file: b, number: 1 },
      { file: a, number: 1 },
    ],
    signal,
  );
  expect(read).toHaveBeenCalledTimes(1);
  if (typeof result === "string") throw Error(result);
  expect(result.count).toBe(3);
  expect(result.file.type).toBe("application/pdf");
  const bytes = await result.file.arrayBuffer();
  expect(bytes.byteLength).toBe(result.file.size);
  expect(Buffer.from(bytes).toString("latin1")).not.toContain("discard");
  const pages = (await PDFDocument.load(bytes)).getPages();
  expect(pages.map((p) => p.getRotation().angle)).toEqual([0, 0, 90]);
  expect(
    pages.map((p) => (p.node.Contents() as PDFRawStream).getContentsString()),
  ).toEqual(
    ["first", "second", "third"].map(
      (label) => `BT /F1 12 Tf 20 100 Td (${label}) Tj ET`,
    ),
  );
});

it("rejects invalid page lists and duplicate selections", async () => {
  const file = await save(await source(["one"]));
  for (const numbers of [
    [],
    [0],
    [1.5],
    [2],
    [1, 1],
    Array.from({ length: pageLimit + 1 }, (_, i) => i + 1),
  ]) {
    expect(
      await mergePdfs(
        numbers.map((number) => ({ file, number })),
        signal,
      ),
    ).toBe("pages");
  }
});

it("checks aggregate size before reading any document", async () => {
  const file = new File(["a"], "a.pdf");
  const read = vi.spyOn(file, "arrayBuffer");
  const large = new File(["b"], "b.pdf");
  Object.defineProperty(large, "size", { value: pdfByteLimit });
  expect(
    await mergePdfs(
      [
        { file, number: 1 },
        { file: large, number: 1 },
      ],
      signal,
    ),
  ).toBe("large");
  expect(read).not.toHaveBeenCalled();
});

it("rejects signed PDFs and interactive forms", async () => {
  const doc = await source(["one"]);
  doc.getForm().createTextField("field");
  expect(await mergePdfs([{ file: await save(doc), number: 1 }], signal)).toBe(
    "form",
  );
  doc.context.register(doc.context.obj({ Type: "Sig" }));
  expect(await mergePdfs([{ file: await save(doc), number: 1 }], signal)).toBe(
    "signed",
  );
});

it("rejects links that would include an omitted page", async () => {
  const doc = await source(["one", "hidden"]);
  doc.getPage(0).node.addAnnot(
    doc.context.register(
      doc.context.obj({
        Type: "Annot",
        Subtype: "Link",
        Rect: [0, 0, 10, 10],
        Dest: [doc.getPage(1).ref, "Fit"],
      }),
    ),
  );
  expect(await mergePdfs([{ file: await save(doc), number: 1 }], signal)).toBe(
    "references",
  );
});

it("distinguishes password protection from broken files", async () => {
  const file = new File(
    [await readFile("tests/fixtures/password-protected.pdf")],
    "private.pdf",
  );
  expect(await mergePdfs([{ file, number: 1 }], signal)).toBe("locked");
  expect(
    await mergePdfs(
      [{ file: new File(["bad"], "bad.pdf"), number: 1 }],
      signal,
    ),
  ).toBe("invalid");
});

it("stops before reading the next file when cancelled", async () => {
  const controller = new AbortController();
  const file = await save(await source(["one"]));
  const next = await save(await source(["two"]));
  const read = vi.spyOn(next, "arrayBuffer");
  const data = await file.arrayBuffer();
  vi.spyOn(file, "arrayBuffer").mockImplementation(async () => {
    controller.abort();
    return data;
  });
  await expect(
    mergePdfs(
      [
        { file, number: 1 },
        { file: next, number: 1 },
      ],
      controller.signal,
    ),
  ).rejects.toMatchObject({ name: "AbortError" });
  expect(read).not.toHaveBeenCalled();
});
