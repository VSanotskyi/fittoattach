import { expect, it } from "vitest";
import { PDFDocument, PDFName, PDFRawStream } from "pdf-lib";
import { unzlibSync } from "fflate";
import { optimize } from "../../src/lib/compress-pdf";
async function save(doc: PDFDocument, compact = false) {
  return new File(
    [(await doc.save({ useObjectStreams: compact })).slice()],
    "source.pdf",
    { type: "application/pdf" },
  );
}
it("losslessly compresses drawing instructions and preserves page size and link annotations", async () => {
  const doc = await PDFDocument.create();
  const page = doc.addPage([350, 280]);
  const commands = "0 0 20 20 re f\n".repeat(900);
  page.node.addAnnot(
    doc.context.register(
      doc.context.obj({
        Type: "Annot",
        Subtype: "Link",
        Rect: [0, 0, 50, 50],
        Dest: [page.ref, "Fit"],
      }),
    ),
  );
  page.node.set(
    PDFName.of("Contents"),
    doc.context.register(doc.context.stream(commands)),
  );
  const source = await save(doc);
  const result = await optimize(
    source,
    "lossless",
    new AbortController().signal,
  );
  if (typeof result === "string") throw Error(result);
  expect(result.file.size).toBeLessThan(source.size);
  const restored = await PDFDocument.load(await result.file.arrayBuffer());
  const output = restored.getPage(0);
  expect(output.getSize()).toEqual({ width: 350, height: 280 });
  expect(output.node.Annots()?.size()).toBe(1);
  const stream = output.node.lookup(PDFName.of("Contents"));
  if (!(stream instanceof PDFRawStream)) throw Error("Missing page stream");
  expect(new TextDecoder().decode(unzlibSync(stream.contents))).toBe(commands);
});
it("declines signed PDFs and avoids replacing a compact original", async () => {
  const doc = await PDFDocument.create();
  doc.addPage();
  const signal = new AbortController().signal;
  expect(await optimize(await save(doc, true), "lossless", signal)).toBe(
    "unchanged",
  );
  doc.context.register(
    doc.context.obj({ Type: "Sig", ByteRange: [0, 1, 2, 3] }),
  );
  expect(await optimize(await save(doc), "strong", signal)).toBe("signed");
});
it("honors cancellation", async () => {
  const doc = await PDFDocument.create();
  doc.addPage();
  await expect(
    optimize(await save(doc), "balanced", AbortSignal.abort()),
  ).rejects.toMatchObject({ name: "AbortError" });
});
