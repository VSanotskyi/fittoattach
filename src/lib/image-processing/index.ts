import { resizePlan, type Resize } from "./resize";
import { adjustColors } from "./adjustments";
import {
  oriented,
  original,
  sourceRect,
  sameCrop,
  type Crop,
  type Rect,
} from "./crop";
import { inspectImage } from "./inspect";
import type { ImageInfo } from "./inspect-raster";
export { imageFormats } from "./inspect-raster";

export const MAX_OUTPUT_BYTES = 2_000_000;

export const outputExtensions = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const;

export type OutputMime = keyof typeof outputExtensions;
const MAX_INPUT_BYTES = 32 * 1024 * 1024;
const MAX_FULL_DECODE_PIXELS = 26_000_000;
const MAX_JPEG_SOURCE_PIXELS = 50_000_000;
const MAX_SOURCE_EDGE = 8192;
const MAX_RESIZED_DECODE_EDGE = 4096;
const MAX_OUTPUT_EDGE = 4096;
const MIN_OUTPUT_EDGE = 1280;
const SMALL_FILE_MIN_EDGE = 480;
const QUALITIES = [0.92, 0.82, 0.72, 0.62];

export type ImageError =
  | "unsupportedFormat"
  | "invalidImage"
  | "inputTooLarge"
  | "sourceEdgeTooLarge"
  | "jpegSourceTooManyPixels"
  | "pngSourceTooManyPixels"
  | "imageSourceTooManyPixels"
  | "heicDecodeFailed"
  | "decodeResizeFailed"
  | "encodingFailed"
  | "transparencyLost"
  | "invalidDimensions"
  | "limitUnreachable"
  | "cancelled";

export type ImageResult =
  | {
      status: "ready";
      blob: Blob;
      unchanged: boolean;
      dimensions?: { width: number; height: number };
    }
  | { status: "confirmTransparency" }
  | { status: "confirmAnimation" }
  | { status: "error"; code: ImageError };

function error(code: ImageError): ImageResult {
  return { status: "error", code };
}

async function hasTransparency(
  context: CanvasRenderingContext2D,
  bitmap: ImageBitmap,
  area: Rect,
  signal?: AbortSignal,
) {
  // Read stripes at full resolution to detect even a single transparent pixel.
  const { width, height } = area;
  const rows = Math.min(128, height);
  context.canvas.width = width;
  context.canvas.height = rows;

  for (let y = 0; y < height; y += rows) {
    signal?.throwIfAborted();
    const count = Math.min(rows, height - y);
    context.clearRect(0, 0, width, rows);
    context.drawImage(
      bitmap,
      area.x,
      area.y + y,
      width,
      count,
      0,
      0,
      width,
      count,
    );
    const { data } = context.getImageData(0, 0, width, count);
    for (let index = 3; index < data.length; index += 4) {
      if (data[index] !== 255) return true;
    }
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
  }
  return false;
}

async function encodeImage(
  context: CanvasRenderingContext2D,
  bitmap: ImageBitmap,
  output: OutputMime,
  preserveTransparency: boolean,
  maxOutputBytes: number,
  crop: Crop,
  rect: Rect,
  plan: ReturnType<typeof resizePlan>,
  signal?: AbortSignal,
): Promise<ImageResult> {
  const { canvas } = context;

  const longest = Math.max(crop.width, crop.height);
  const minimum =
    output === "image/png"
      ? 1
      : Math.min(
          longest,
          maxOutputBytes <= 200_000 ? SMALL_FILE_MIN_EDGE : MIN_OUTPUT_EDGE,
        );
  const png = output === "image/png";
  const qualities = png ? [undefined] : QUALITIES;
  let edge = png ? longest : Math.min(longest, MAX_OUTPUT_EDGE);

  while (true) {
    signal?.throwIfAborted();
    canvas.width =
      plan?.width ?? Math.max(1, Math.round((crop.width * edge) / longest));
    canvas.height =
      plan?.height ?? Math.max(1, Math.round((crop.height * edge) / longest));
    if (output === "image/jpeg" && !crop.adjustments) {
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
    }
    const dw = plan?.drawWidth ?? canvas.width;
    const dh = plan?.drawHeight ?? canvas.height;
    if (
      crop.turns ||
      crop.flipX ||
      crop.flipY ||
      dw !== canvas.width ||
      dh !== canvas.height
    ) {
      context.translate(canvas.width / 2, canvas.height / 2);
      if (crop.flipX || crop.flipY)
        context.scale(crop.flipX ? -1 : 1, crop.flipY ? -1 : 1);
      context.rotate((crop.turns * Math.PI) / 2);
      const w = crop.turns % 2 ? dh : dw;
      const h = crop.turns % 2 ? dw : dh;
      context.drawImage(
        bitmap,
        rect.x,
        rect.y,
        rect.width,
        rect.height,
        -w / 2,
        -h / 2,
        w,
        h,
      );
    } else if (sameCrop(crop, original(bitmap))) {
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    } else {
      context.drawImage(
        bitmap,
        rect.x,
        rect.y,
        rect.width,
        rect.height,
        0,
        0,
        canvas.width,
        canvas.height,
      );
    }

    adjustColors(context, crop.adjustments);
    // Keep the confirmed white JPEG background neutral after color edits.
    if (output === "image/jpeg" && crop.adjustments) {
      context.resetTransform();
      context.globalCompositeOperation = "destination-over";
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
    }

    for (const quality of qualities) {
      const blob = await new Promise<Blob | null>((resolve) => {
        if (quality === undefined) canvas.toBlob(resolve, output);
        else canvas.toBlob(resolve, output, quality);
      });
      signal?.throwIfAborted();
      if (!blob || blob.type !== output || blob.size === 0) {
        return error("encodingFailed");
      }
      if (blob.size > maxOutputBytes) continue;
      const info = inspectImage(new Uint8Array(await blob.arrayBuffer()));
      signal?.throwIfAborted();
      if (typeof info === "string" || info.mime !== output || info.animated)
        return error("encodingFailed");

      if (plan && (info.width !== plan.width || info.height !== plan.height))
        return error("encodingFailed");
      if (preserveTransparency) {
        const encodedBitmap = await createImageBitmap(blob);
        try {
          if (
            !(await hasTransparency(
              context,
              encodedBitmap,
              original(encodedBitmap),
              signal,
            ))
          )
            return error("transparencyLost");
        } finally {
          encodedBitmap.close();
        }
      }
      return {
        status: "ready",
        blob,
        unchanged: false,
        ...(plan
          ? { dimensions: { width: info.width, height: info.height } }
          : {}),
      };
    }

    if (plan || edge === minimum) return error("limitUnreachable");
    edge = Math.max(minimum, Math.floor(edge * 0.75));
  }
}

export async function prepareImage(
  file: File,
  {
    output = "image/jpeg",
    maxOutputBytes = MAX_OUTPUT_BYTES,
    flattenTransparency = false,
    firstFrame = false,
    forceEncode = false,
    resize,
    crop,
    signal,
    onInspected,
    onDecoded,
  }: {
    output?: OutputMime;
    maxOutputBytes?: number;
    flattenTransparency?: boolean;
    firstFrame?: boolean;
    forceEncode?: boolean;
    resize?: Resize;
    crop?: Crop;
    signal?: AbortSignal;
    onInspected?: (info: ImageInfo) => void;
    onDecoded?: (bitmap: ImageBitmap, info: ImageInfo) => void;
  } = {},
): Promise<ImageResult> {
  let bitmap: ImageBitmap | undefined;
  let canvas: HTMLCanvasElement | undefined;

  try {
    signal?.throwIfAborted();
    if (!Number.isSafeInteger(maxOutputBytes) || maxOutputBytes < 1)
      return error("limitUnreachable");
    if (file.size === 0) return error("invalidImage");
    if (file.size > MAX_INPUT_BYTES) return error("inputTooLarge");

    const info = inspectImage(new Uint8Array(await file.arrayBuffer()));
    signal?.throwIfAborted();
    if (typeof info === "string") return error(info);
    const { mime, width, height } = info;
    if (width <= 0 || height <= 0) return error("invalidImage");
    if (Math.max(width, height) > MAX_SOURCE_EDGE) {
      return error("sourceEdgeTooLarge");
    }

    const pixels = width * height;
    if (mime === "image/jpeg" && pixels > MAX_JPEG_SOURCE_PIXELS) {
      return error("jpegSourceTooManyPixels");
    }
    if (mime !== "image/jpeg" && pixels > MAX_FULL_DECODE_PIXELS) {
      return error(
        mime === "image/png"
          ? "pngSourceTooManyPixels"
          : "imageSourceTooManyPixels",
      );
    }
    onInspected?.(info);
    if (info.animated && !firstFrame) return { status: "confirmAnimation" };

    const options: ImageBitmapOptions = { imageOrientation: "from-image" };
    const resizeDecode =
      mime === "image/jpeg" && pixels > MAX_FULL_DECODE_PIXELS;
    if (resizeDecode) {
      const orientedWidth = info.swapsAxes ? height : width;
      const orientedHeight = info.swapsAxes ? width : height;
      const scale =
        MAX_RESIZED_DECODE_EDGE / Math.max(orientedWidth, orientedHeight);
      options.resizeWidth = Math.max(1, Math.round(orientedWidth * scale));
      options.resizeHeight = Math.max(1, Math.round(orientedHeight * scale));
      options.resizeQuality = "high";
    }

    // The bitmap size is bounded after decode. Peak decoder memory is browser-dependent.
    const source = file.type === mime ? file : file.slice(0, file.size, mime);
    const isHeif = mime === "image/heic" || mime === "image/heif";
    try {
      bitmap = await createImageBitmap(source, options);
    } catch (cause) {
      signal?.throwIfAborted();
      if (!isHeif) throw cause;
      try {
        const { decodeHeifLocally } = await import("./decode-heif");
        bitmap = await decodeHeifLocally(source, signal);
      } catch {
        signal?.throwIfAborted();
        return error("heicDecodeFailed");
      }
    }
    signal?.throwIfAborted();
    if (
      resizeDecode &&
      (bitmap.width !== options.resizeWidth ||
        bitmap.height !== options.resizeHeight)
    ) {
      return error("decodeResizeFailed");
    }
    if (
      Math.max(bitmap.width, bitmap.height) > MAX_SOURCE_EDGE ||
      (mime !== "image/jpeg" &&
        bitmap.width * bitmap.height > MAX_FULL_DECODE_PIXELS)
    )
      return error("imageSourceTooManyPixels");

    onDecoded?.(bitmap, info);
    const frame = crop ?? original(bitmap);
    const rect = sourceRect(frame, bitmap);
    if (
      ![frame.x, frame.y, frame.width, frame.height, frame.turns].every(
        Number.isSafeInteger,
      ) ||
      frame.turns < 0 ||
      frame.turns > 3 ||
      rect.x < 0 ||
      rect.y < 0 ||
      rect.width < 1 ||
      rect.height < 1 ||
      rect.x + rect.width > bitmap.width ||
      rect.y + rect.height > bitmap.height
    )
      return error("invalidImage");
    if (
      sameCrop(frame, original(bitmap)) &&
      !forceEncode &&
      !resize &&
      mime === output &&
      !info.animated &&
      !resizeDecode &&
      source.size <= maxOutputBytes
    ) {
      return { status: "ready", blob: source, unchanged: true };
    }

    // Large JPEGs are decoded at a bounded size. Scale the crop back to
    // source pixels when computing a percentage or proportional dimension.
    let plan: ReturnType<typeof resizePlan>;
    if (resize) {
      const sourceSize = oriented(info, frame.turns + (info.swapsAxes ? 1 : 0));
      const decoded = oriented(bitmap, frame.turns);
      const reference = resizeDecode
        ? {
            width: Math.round((frame.width * sourceSize.width) / decoded.width),
            height: Math.round(
              (frame.height * sourceSize.height) / decoded.height,
            ),
          }
        : frame;
      plan = resizePlan(reference, resize);
      if (!plan) return error("invalidDimensions");
    }
    canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) return error("encodingFailed");
    try {
      const transparent =
        mime !== "image/jpeg" &&
        (await hasTransparency(context, bitmap, rect, signal));
      if (transparent && output === "image/jpeg" && !flattenTransparency)
        return { status: "confirmTransparency" };
      return await encodeImage(
        context,
        bitmap,
        output,
        transparent && output !== "image/jpeg",
        maxOutputBytes,
        frame,
        rect,
        plan,
        signal,
      );
    } catch {
      return error(signal?.aborted ? "cancelled" : "encodingFailed");
    }
  } catch {
    return error(signal?.aborted ? "cancelled" : "invalidImage");
  } finally {
    bitmap?.close();
    if (canvas) {
      canvas.width = 0;
      canvas.height = 0;
    }
  }
}
