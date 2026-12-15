import { PDFDocument, PDFDict, PDFName, PDFRawStream } from "pdf-lib";
import { zlibSync } from "fflate";
import { openPdf, pageLimit, pdfByteLimit } from "./pdf-pages";
import { inspectImage } from "./image-processing/inspect";

export type Mode = "lossless" | "balanced" | "strong";
const name = PDFName.of;

// Re-encode only plain RGB JPEGs. Leave masks, custom decoding and colour profiles untouched.
async function smallerJpeg(
  stream: PDFRawStream,
  mode: Exclude<Mode, "lossless">,
  signal: AbortSignal,
) {
  const { dict, contents } = stream;
  const value = (key: string) => dict.get(name(key))?.toString();
  if (
    value("Subtype") !== "/Image" ||
    value("ColorSpace") !== "/DeviceRGB" ||
    value("BitsPerComponent") !== "8" ||
    ["Decode", "DecodeParms", "Mask", "SMask", "ImageMask", "Alternates"].some(
      (key) => dict.has(name(key)),
    )
  )
    return;
  const info = inspectImage(contents);
  if (
    typeof info === "string" ||
    info.mime !== "image/jpeg" ||
    info.width * info.height > 16_000_000 ||
    Math.max(info.width, info.height) > 8192 ||
    info.width !== Number(value("Width")) ||
    info.height !== Number(value("Height"))
  )
    return;
  const bitmap = await createImageBitmap(
    new Blob([contents.slice()], { type: "image/jpeg" }),
    { imageOrientation: "none" },
  );
  const canvas = document.createElement("canvas");
  try {
    signal.throwIfAborted();
    if (bitmap.width !== info.width || bitmap.height !== info.height) return;
    const scale = Math.min(
      1,
      (mode === "strong" ? 1500 : 2400) / Math.max(info.width, info.height),
    );
    canvas.width = Math.max(1, Math.round(info.width * scale));
    canvas.height = Math.max(1, Math.round(info.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", mode === "strong" ? 0.55 : 0.8),
    );
    if (!blob || blob.type !== "image/jpeg" || blob.size >= contents.length)
      return;
    const copy = dict.clone();
    copy.set(name("Width"), dict.context.obj(canvas.width));
    copy.set(name("Height"), dict.context.obj(canvas.height));
    return PDFRawStream.of(copy, new Uint8Array(await blob.arrayBuffer()));
  } finally {
    bitmap.close();
    canvas.width = canvas.height = 0;
  }
}

export async function optimize(file: File, mode: Mode, signal: AbortSignal) {
  const doc = await PDFDocument.load(await file.arrayBuffer(), {
    updateMetadata: false,
    throwOnInvalidObject: true,
  });
  signal.throwIfAborted();
  const count = doc.getPageCount();
  if (!count || count > pageLimit) return "pages";
  for (const [ref, obj] of doc.context.enumerateIndirectObjects()) {
    signal.throwIfAborted();
    if (
      obj instanceof PDFDict &&
      (obj.has(name("ByteRange")) ||
        obj.get(name("FT")) === name("Sig") ||
        obj.get(name("Type")) === name("Sig"))
    )
      return "signed";
    if (!(obj instanceof PDFRawStream) || obj.dict.has(name("F"))) continue;
    const filter = obj.dict.get(name("Filter"));
    if (
      filter === name("DCTDecode") &&
      mode !== "lossless" &&
      typeof createImageBitmap === "function"
    ) {
      const jpeg = await smallerJpeg(obj, mode, signal);
      if (jpeg) doc.context.assign(ref, jpeg);
    } else if (
      !filter &&
      !obj.dict.has(name("DecodeParms")) &&
      !obj.dict.has(name("Type")) &&
      obj.contents.length > 128
    ) {
      // Plain content streams can be compressed without changing PDF drawing operators.
      const zipped = zlibSync(obj.contents);
      if (zipped.length + 32 < obj.contents.length) {
        const dict = obj.dict.clone();
        dict.set(name("Filter"), name("FlateDecode"));
        doc.context.assign(ref, PDFRawStream.of(dict, zipped));
      }
    }
  }
  signal.throwIfAborted();
  const bytes = await doc.save({
    updateFieldAppearances: false,
    addDefaultPage: false,
    useObjectStreams: true,
  });
  signal.throwIfAborted();
  if (bytes.length >= file.size) return "unchanged";
  return {
    file: new File(
      [bytes.slice()],
      file.name.replace(/\.pdf$/i, "") + "-compressed.pdf",
      { type: "application/pdf" },
    ),
    count,
  };
}

async function readText(file: File, signal: AbortSignal) {
  const pdf = await openPdf(file, signal);
  try {
    if (pdf.numPages > pageLimit) return "pages";
    const text: string[] = [];
    for (let n = 1; n <= pdf.numPages; n++) {
      signal.throwIfAborted();
      const page = await pdf.getPage(n);
      const data = await page.getTextContent();
      text.push(data.items.map((i) => ("str" in i ? i.str : "")).join(""));
      page.cleanup();
    }
    return text;
  } finally {
    if (!signal.aborted) await pdf.loadingTask.destroy();
  }
}

export async function compressPdf(file: File, mode: Mode, signal: AbortSignal) {
  if (file.size > pdfByteLimit) return "large";
  try {
    const before = await readText(file, signal);
    if (before === "pages") return before;
    const result = await optimize(file, mode, signal);
    if (typeof result === "string") return result;
    const after = await readText(result.file, signal);
    if (
      after === "pages" ||
      before.length !== result.count ||
      after.length !== before.length ||
      before.some((text, i) => text !== after[i])
    )
      return "invalid";
    return result;
  } catch (error) {
    signal.throwIfAborted();
    return error instanceof Error &&
      ["EncryptedPDFError", "PasswordException"].includes(error.name)
      ? "locked"
      : "invalid";
  }
}
