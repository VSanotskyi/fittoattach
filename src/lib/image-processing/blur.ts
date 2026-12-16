import { verifiedPng } from "./photo-privacy";

export type Point = { x: number; y: number };
export type Area = Point & { width: number; height: number };
export type Edit = Area & { mode: "blur" | "cover" };

export function selection(a: Point, b: Point): Area {
  const x = Math.min(a.x, b.x),
    y = Math.min(a.y, b.y);
  return { x, y, width: Math.abs(b.x - a.x), height: Math.abs(b.y - a.y) };
}

export function keyboardArea(
  area: Area,
  dx: number,
  dy: number,
  resize: boolean,
): Area {
  const { x, y, width, height } = area;
  if (resize)
    return {
      x,
      y,
      width: Math.max(0.01, Math.min(1 - x, width + dx)),
      height: Math.max(0.01, Math.min(1 - y, height + dy)),
    };
  return {
    ...area,
    x: Math.max(0, Math.min(1 - width, x + dx)),
    y: Math.max(0, Math.min(1 - height, y + dy)),
  };
}

// Work on a small sample so blur works without CanvasRenderingContext2D.filter
// on mobile Safari. Average premultiplied color to avoid transparent fringes.
function soften(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const image = ctx.getImageData(0, 0, w, h);
  const src = image.data.slice();
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let r = 0,
        g = 0,
        b = 0,
        a = 0,
        n = 0;
      for (let j = Math.max(0, y - 1); j <= Math.min(h - 1, y + 1); j++)
        for (let i = Math.max(0, x - 1); i <= Math.min(w - 1, x + 1); i++) {
          const p = (j * w + i) * 4;
          const alpha = src[p + 3];
          r += src[p] * alpha;
          g += src[p + 1] * alpha;
          b += src[p + 2] * alpha;
          a += alpha;
          n++;
        }
      const dest = (y * w + x) * 4;
      image.data[dest] = r / (a || 1);
      image.data[dest + 1] = g / (a || 1);
      image.data[dest + 2] = b / (a || 1);
      image.data[dest + 3] = a / n;
    }
  ctx.putImageData(image, 0, 0);
}

export function renderEdits(
  canvas: HTMLCanvasElement,
  source: ImageBitmap,
  edits: Edit[],
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error("Canvas unavailable");
  const { width: w, height: h } = source;
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(source, 0, 0);
  const scratch = document.createElement("canvas");
  try {
    // Hide pixels before sampling, then restore hard edges after blurring.
    for (const mode of ["cover", "blur", "cover"] as const)
      for (const area of edits) {
        if (area.mode !== mode) continue;
        const x = Math.floor(area.x * w),
          y = Math.floor(area.y * h);
        const width = Math.min(w, Math.ceil((area.x + area.width) * w)) - x;
        const height = Math.min(h, Math.ceil((area.y + area.height) * h)) - y;
        if (mode === "cover") {
          ctx.fillStyle = "#000";
          ctx.fillRect(x, y, width, height);
          continue;
        }
        const scale = Math.min(
          0.125,
          6 / Math.min(width, height),
          48 / Math.max(width, height),
        );
        scratch.width = Math.max(1, Math.round(width * scale));
        scratch.height = Math.max(1, Math.round(height * scale));
        const sample = scratch.getContext("2d", { willReadFrequently: true });
        if (!sample) throw Error("Canvas unavailable");
        sample.imageSmoothingQuality = "high";
        sample.drawImage(
          canvas,
          x,
          y,
          width,
          height,
          0,
          0,
          scratch.width,
          scratch.height,
        );
        soften(sample, scratch.width, scratch.height);
        ctx.clearRect(x, y, width, height);
        ctx.drawImage(scratch, x, y, width, height);
      }
  } finally {
    scratch.width = scratch.height = 0;
  }
}

async function nativePng(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/png"),
  );
  signal.throwIfAborted();
  if (
    blob?.type === "image/png" &&
    verifiedPng(
      new Uint8Array(await blob.arrayBuffer()),
      canvas.width,
      canvas.height,
    )
  )
    return blob;
}

export async function exportEdits(
  canvas: HTMLCanvasElement,
  signal: AbortSignal,
) {
  const png = await nativePng(canvas, signal).catch(() => undefined);
  signal.throwIfAborted();
  if (png) return png;
  const { encodeStrips } = await import("./png-strips");
  return encodeStrips(canvas, signal);
}

// A reset is an undoable history entry. Store only rectangles, never pixel snapshots.
export function activeEdits(history: (Edit | null)[], index: number) {
  const applied = history.slice(0, index);
  return applied
    .slice(applied.lastIndexOf(null) + 1)
    .filter((edit): edit is Edit => edit !== null);
}
