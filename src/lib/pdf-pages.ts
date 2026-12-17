import type { PDFDocumentProxy, PDFPageProxy } from "pdfjs-dist";

export const pageLimit = 20;
export const pdfByteLimit = 32 * 1024 * 1024;

export async function openPdf(file: File, signal: AbortSignal) {
  const pdf = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const base = new URL(`/pdfjs/${pdf.version}/`, location.origin).href;
  pdf.GlobalWorkerOptions.workerSrc = base + "legacy/build/pdf.worker.min.mjs";
  pdf.GlobalWorkerOptions.rendererSrc =
    base + "legacy/build/pdf.renderer.min.mjs";
  const data = await file.arrayBuffer();
  signal.throwIfAborted();
  const task = pdf.getDocument({
    data,
    stopAtErrors: true,
    cMapUrl: base + "cmaps/",
    standardFontDataUrl: base + "standard_fonts/",
    wasmUrl: base + "wasm/",
    iccUrl: base + "iccs/",
    canvasMaxAreaInBytes: 32 * 1024 * 1024,
  });
  const cancel = () => void task.destroy();
  signal.addEventListener("abort", cancel, { once: true });
  try {
    return await task.promise;
  } catch (error) {
    // A failed load has no document owner to release its PDF.js worker.
    signal.removeEventListener("abort", cancel);
    if (!signal.aborted) await task.destroy();
    throw error;
  }
}

// Upscaling a single scan blurs letter shapes. Cap the OCR scale at the
// original pixel density. Leave multi-image and vector pages at full quality.
async function scanScale(page: PDFPageProxy, scale: number) {
  const { OPS, Util } = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const { fnArray, argsArray } = await page.getOperatorList();
  let matrix = page.getViewport({ scale: 1 }).transform;
  let native: number | undefined;
  for (const [index, op] of fnArray.entries()) {
    if (op === OPS.dependency || op === OPS.save) continue;
    if (op === OPS.restore && native !== undefined) continue;
    if (op === OPS.transform) {
      matrix = Util.transform(matrix, argsArray[index]);
      continue;
    }
    if (op !== OPS.paintImageXObject || native !== undefined) return scale;
    const [, width, height] = argsArray[index];
    const [a, b, c, d] = matrix;
    native = Math.min(width / Math.hypot(a, b), height / Math.hypot(c, d));
  }
  return native && native > 0 ? Math.min(scale, native) : scale;
}

async function render<T>(
  pdf: PDFDocumentProxy,
  number: number,
  edge: number,
  signal: AbortSignal,
  encode: (
    canvas: HTMLCanvasElement,
    view: {
      viewBox: number[];
      rotation: number;
      width: number;
      height: number;
    },
  ) => T,
  rotation = 0,
  purpose: "export" | "ocr" = "export",
) {
  signal.throwIfAborted();
  const page = await pdf.getPage(number);
  const canvas = document.createElement("canvas");
  try {
    signal.throwIfAborted();
    const { width, height } = page.getViewport({ scale: 1 });
    if (!Number.isFinite(width + height) || width <= 0 || height <= 0)
      throw new Error("Invalid page size");
    const target = edge / Math.max(width, height);
    const scale = purpose === "ocr" ? await scanScale(page, target) : target;
    signal.throwIfAborted();
    const viewport = page.getViewport({
      scale,
      rotation: page.rotate + rotation,
    });
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    const job = page.render({ canvas, viewport, background: "#fff" });
    const cancel = () => job.cancel();
    signal.addEventListener("abort", cancel, { once: true });
    try {
      await job.promise;
    } finally {
      signal.removeEventListener("abort", cancel);
    }
    signal.throwIfAborted();
    return await encode(canvas, viewport);
  } finally {
    canvas.width = canvas.height = 0;
    page.cleanup();
  }
}

export function thumbnail(
  pdf: PDFDocumentProxy,
  number: number,
  signal: AbortSignal,
) {
  return render(pdf, number, 180, signal, (canvas) =>
    canvas.toDataURL("image/jpeg", 0.8),
  );
}

export async function pageFile(
  pdf: PDFDocumentProxy,
  number: number,
  signal: AbortSignal,
  rotation = 0,
  purpose: "export" | "ocr" = "export",
) {
  const blob = await render(
    pdf,
    number,
    2048,
    signal,
    (canvas) =>
      new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (value) =>
            value ? resolve(value) : reject(new Error("PNG encoding failed")),
          "image/png",
        );
      }),
    rotation,
    purpose,
  );
  return new File([blob], `page-${String(number).padStart(3, "0")}.png`, {
    type: "image/png",
  });
}

export function signaturePreview(
  pdf: PDFDocumentProxy,
  number: number,
  signal: AbortSignal,
) {
  return render(pdf, number, 1280, signal, (canvas, view) => ({
    image: canvas.toDataURL("image/jpeg", 0.9),
    aspect: view.width / view.height,
    box: view.viewBox,
    rotation: view.rotation,
    number,
  }));
}
