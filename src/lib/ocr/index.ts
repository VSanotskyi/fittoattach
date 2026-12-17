import { checkPhoto } from "../image-processing/still-photo";
import { openPdf, pageFile, pageLimit, pdfByteLimit } from "../pdf-pages";
import { withRecognizer, type OcrLanguage } from "./engine";

export type PdfTextMode = "auto" | "scan";
export type OcrSource = { file: File; kind: "photo" | "pdf"; count: number };

export async function checkSource(file: File, signal: AbortSignal) {
  if (file.size > pdfByteLimit) return "large";
  const prefix = await file.slice(0, 5).text();
  signal.throwIfAborted();
  if (prefix !== "%PDF-") {
    const error = await checkPhoto(file);
    signal.throwIfAborted();
    if (error) return "invalid";
    return { file, kind: "photo", count: 1 } as const;
  }
  try {
    const pdf = await openPdf(file, signal);
    try {
      const count = pdf.numPages;
      if (!count || count > pageLimit) return "pages";
      return { file, kind: "pdf", count } as const;
    } finally {
      if (!signal.aborted) await pdf.loadingTask.destroy();
    }
  } catch (error) {
    signal.throwIfAborted();
    return error instanceof Error && error.name === "PasswordException"
      ? "locked"
      : "invalid";
  }
}

// Composite transparency on white and send only a bounded, upright PNG.
async function photoPng(file: File, signal: AbortSignal) {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  try {
    try {
      signal.throwIfAborted();
      const scale = Math.min(1, 2048 / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    } finally {
      bitmap.close();
    }
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (blob) =>
          blob?.size ? resolve(blob) : reject(new Error("PNG encoding failed")),
        "image/png",
      ),
    );
  } finally {
    canvas.width = canvas.height = 0;
  }
}

// PDF.js represents spaces explicitly and may split a single word across
// fonts. Joining every item with a space would break URLs and mixed scripts.
async function embeddedText(
  pdf: Awaited<ReturnType<typeof openPdf>>,
  number: number,
  signal: AbortSignal,
) {
  const page = await pdf.getPage(number);
  try {
    signal.throwIfAborted();
    const { items } = await page.getTextContent({ disableNormalization: true });
    signal.throwIfAborted();
    let text = "";
    for (const item of items) {
      if (!("str" in item)) continue;
      text += item.str;
      if (item.hasEOL) text += "\n";
    }
    // Missing character maps may produce replacement or private-use glyphs.
    if (/[\uFFFD\p{Co}\u0000]/u.test(text) || !/[\p{L}\p{N}]/u.test(text))
      return "";
    return text.trim();
  } catch {
    signal.throwIfAborted();
    return "";
  } finally {
    page.cleanup();
  }
}

export async function recognize(
  source: OcrSource,
  language: OcrLanguage,
  signal: AbortSignal,
  progress: (page: number) => void,
  mode: PdfTextMode = "auto",
) {
  return withRecognizer(language, signal, async (read) => {
    signal.throwIfAborted();
    if (source.kind === "photo") {
      progress(1);
      return read(await photoPng(source.file, signal));
    }
    const pdf = await openPdf(source.file, signal);
    const pages: string[] = [];
    try {
      for (let page = 1; page <= source.count; page++) {
        signal.throwIfAborted();
        progress(page);
        const original =
          mode === "auto" ? await embeddedText(pdf, page, signal) : "";
        if (original) pages.push(original);
        else {
          const png = await pageFile(pdf, page, signal, 0, "ocr");
          pages.push(await read(png));
        }
      }
      return pages.join("\n\n").trim();
    } finally {
      if (!signal.aborted) await pdf.loadingTask.destroy();
    }
  });
}
