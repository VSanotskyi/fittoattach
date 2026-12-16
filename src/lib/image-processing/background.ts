import { inspectImage } from "./inspect";
import { maskEdge } from "./subject-mask";

export async function checkPhoto(
  file: File,
  readExif?: (block: DataView) => void,
) {
  if (file.size > 32 * 1024 * 1024) return "inputTooLarge";
  const info = inspectImage(new Uint8Array(await file.arrayBuffer()), readExif);
  if (typeof info === "string") return info;
  if (
    !["image/jpeg", "image/png", "image/webp"].includes(info.mime) ||
    info.animated
  )
    return "unsupportedFormat";
  if (!info.width || !info.height) return "invalidImage";
  if (Math.max(info.width, info.height) > 8192) return "sourceEdgeTooLarge";
  if (info.width * info.height > 16_000_000) return "pixels";
  // Decode before replacing the current photo and its downloadable result.
  try {
    const bitmap = await createImageBitmap(file);
    bitmap.close();
  } catch {
    return "invalidImage";
  }
}

async function infer(pixels: Uint8ClampedArray, signal: AbortSignal) {
  const worker = new Worker(
    new URL("./background.worker.ts", import.meta.url),
    { type: "module" },
  );
  let timer: ReturnType<typeof setTimeout> | undefined;
  let cancel: () => void = () => {};
  try {
    return await new Promise<
      Uint8ClampedArray<ArrayBuffer> | "failed" | "empty"
    >((resolve, reject) => {
      cancel = () => reject(signal.reason);
      timer = setTimeout(() => resolve("failed"), 120_000);
      signal.addEventListener("abort", cancel, { once: true });
      worker.onerror = worker.onmessageerror = () => resolve("failed");
      worker.onmessage = ({ data }) => resolve(data);
      worker.postMessage(pixels, [pixels.buffer]);
    });
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", cancel);
    worker.terminate();
  }
}

export async function cutout(file: File, signal: AbortSignal) {
  signal.throwIfAborted();
  const bitmap = await createImageBitmap(file);
  const small = document.createElement("canvas");
  const output = document.createElement("canvas");
  try {
    signal.throwIfAborted();
    if (bitmap.width * bitmap.height > 16_000_000) return "pixels";
    small.width = small.height = maskEdge;
    const ctx = small.getContext("2d")!;
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, maskEdge, maskEdge);
    ctx.drawImage(bitmap, 0, 0, maskEdge, maskEdge);
    const mask = await infer(
      ctx.getImageData(0, 0, maskEdge, maskEdge).data,
      signal,
    );
    signal.throwIfAborted();
    if (typeof mask === "string") return mask;
    ctx.putImageData(new ImageData(mask, maskEdge, maskEdge), 0, 0);
    output.width = bitmap.width;
    output.height = bitmap.height;
    const result = output.getContext("2d")!;
    result.drawImage(bitmap, 0, 0);
    result.globalCompositeOperation = "destination-in";
    result.imageSmoothingQuality = "high";
    result.drawImage(small, 0, 0, output.width, output.height);
    const png = await new Promise<Blob | null>((resolve) =>
      output.toBlob(resolve, "image/png"),
    );
    signal.throwIfAborted();
    if (!png?.size || png.type !== "image/png") return "failed";
    return png;
  } finally {
    bitmap.close();
    small.width = small.height = output.width = output.height = 0;
  }
}
