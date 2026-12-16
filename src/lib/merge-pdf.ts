import {
  degrees,
  EncryptedPDFError,
  PDFDict,
  PDFDocument,
  PDFName,
  type PDFPage,
} from "pdf-lib";
import { pageLimit, pdfByteLimit } from "./pdf-pages";

// Page numbers match the one-based numbers shown by PDF.js.
export type MergePage = { file: File; number: number; rotation?: number };
const name = PDFName.of;

function unsupported(doc: PDFDocument) {
  for (const [, object] of doc.context.enumerateIndirectObjects()) {
    if (!(object instanceof PDFDict)) continue;
    if (
      object.has(name("ByteRange")) ||
      object.get(name("FT")) === name("Sig") ||
      object.get(name("Type")) === name("Sig")
    )
      return "signed";
  }
  // copyPages cannot preserve the source's document-level form state.
  if (doc.catalog.has(name("AcroForm"))) return "form";
}

export async function mergePdfs(
  pages: readonly MergePage[],
  signal: AbortSignal,
) {
  signal.throwIfAborted();
  if (!pages.length || pages.length > pageLimit) return "pages";
  const groups = new Map<File, Map<number, number>>();
  let bytes = 0;
  for (const [position, { file, number }] of pages.entries()) {
    if (!Number.isInteger(number) || number < 1 || number > pageLimit)
      return "pages";
    let group = groups.get(file);
    if (!group) {
      bytes += file.size;
      if (bytes > pdfByteLimit) return "large";
      group = new Map();
      groups.set(file, group);
    }
    if (group.has(number)) return "pages";
    group.set(number, position);
  }

  try {
    const output = await PDFDocument.create();
    const ordered: PDFPage[] = [];
    for (const [file, positions] of groups) {
      signal.throwIfAborted();
      const data = await file.arrayBuffer();
      signal.throwIfAborted();
      const source = await PDFDocument.load(data, {
        updateMetadata: false,
        throwOnInvalidObject: true,
      });
      signal.throwIfAborted();
      const count = source.getPageCount();
      const numbers = [...positions.keys()];
      if (count > pageLimit || numbers.some((n) => n > count)) return "pages";
      const error = unsupported(source);
      if (error) return error;
      // Copy once per source so pages share embedded fonts and images.
      const copies = await output.copyPages(
        source,
        numbers.map((n) => n - 1),
      );
      let index = 0;
      for (const position of positions.values())
        ordered[position] = copies[index++];
    }
    signal.throwIfAborted();
    for (const [index, page] of ordered.entries()) {
      const rotation = pages[index].rotation ?? 0;
      if (rotation)
        page.setRotation(degrees((page.getRotation().angle + rotation) % 360));
      output.addPage(page);
    }
    // Internal destinations can pull in pages outside the selection.
    const selected = new Set(ordered.map((page) => page.ref));
    for (const [ref, object] of output.context.enumerateIndirectObjects()) {
      if (
        object instanceof PDFDict &&
        object.get(name("Type")) === name("Page") &&
        !selected.has(ref)
      )
        return "references";
    }
    const result = await output.save();
    signal.throwIfAborted();
    if (result.byteLength > pdfByteLimit) return "large";
    return {
      file: new File([result.slice()], "merged.pdf", {
        type: "application/pdf",
      }),
      count: ordered.length,
    };
  } catch (error) {
    signal.throwIfAborted();
    // The ES5 build of pdf-lib can lose the Error subclass prototype.
    if (
      error instanceof Error &&
      error.message === new EncryptedPDFError().message
    )
      return "locked";
    return "invalid";
  }
}
