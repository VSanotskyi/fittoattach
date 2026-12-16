import { EncryptedPDFError, PDFDict, PDFDocument, PDFName } from "pdf-lib";
import { pageLimit, pdfByteLimit } from "./pdf-pages";

const name = PDFName.of;

export function isSignature(object: unknown) {
  return (
    object instanceof PDFDict &&
    (object.has(name("ByteRange")) ||
      object.get(name("FT")) === name("Sig") ||
      object.get(name("Type")) === name("Sig"))
  );
}

function unsupported(doc: PDFDocument) {
  for (const [, object] of doc.context.enumerateIndirectObjects()) {
    if (isSignature(object)) return "signed";
  }
  // copyPages cannot preserve the source's document-level form state.
  if (doc.catalog.has(name("AcroForm"))) return "form";
}

export async function readSource(file: File, signal: AbortSignal) {
  signal.throwIfAborted();
  if (file.size > pdfByteLimit) return "large";
  const data = await file.arrayBuffer();
  signal.throwIfAborted();
  const source = await PDFDocument.load(data, {
    updateMetadata: false,
    throwOnInvalidObject: true,
  });
  signal.throwIfAborted();
  if (!source.getPageCount() || source.getPageCount() > pageLimit)
    return "pages";
  return unsupported(source) ?? source;
}

export async function savePdf(
  output: PDFDocument,
  filename: string,
  signal: AbortSignal,
) {
  signal.throwIfAborted();
  // Internal destinations can pull in pages outside the selection.
  const selected = new Set(output.getPages().map((page) => page.ref));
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
    file: new File([result.slice()], filename, { type: "application/pdf" }),
    count: output.getPageCount(),
  };
}

export function pdfError(error: unknown, signal: AbortSignal) {
  signal.throwIfAborted();
  // The ES5 build of pdf-lib can lose the Error subclass prototype.
  return error instanceof Error &&
    error.message === new EncryptedPDFError().message
    ? "locked"
    : "invalid";
}

export async function replacementError(file: File, signal: AbortSignal) {
  try {
    const result = await readSource(file, signal);
    if (typeof result === "string") return result;
  } catch (error) {
    return pdfError(error, signal);
  }
}
