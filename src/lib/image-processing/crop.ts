import { channels, neutral, type Adjustments } from "./adjustments";
export type Size = { width: number; height: number };
export type Rect = Size & { x: number; y: number };
export type Crop = Rect & {
  turns: number;
  flipX?: boolean;
  flipY?: boolean;
  adjustments?: Adjustments;
};
export type History = { steps: Crop[]; index: number };

export function original({ width, height }: Size): Crop {
  return { width, height, x: 0, y: 0, turns: 0 };
}

export function oriented(size: Size, turns: number): Size {
  return turns % 2 ? { width: size.height, height: size.width } : size;
}

export function rotate(crop: Crop, size: Size): Crop {
  const { height } = oriented(size, crop.turns);
  return {
    ...crop,
    flipX: crop.flipY,
    flipY: crop.flipX,
    x: height - crop.y - crop.height,
    y: crop.x,
    width: crop.height,
    height: crop.width,
    turns: (crop.turns + 1) % 4,
  };
}

// Mirrors operate in screen space, so rotating swaps the two mirror axes.
export function flip(crop: Crop, size: Size, axis: "flipX" | "flipY"): Crop {
  const bounds = oriented(size, crop.turns);
  return {
    ...crop,
    [axis]: !crop[axis],
    x: axis === "flipX" ? bounds.width - crop.width - crop.x : crop.x,
    y: axis === "flipY" ? bounds.height - crop.height - crop.y : crop.y,
  };
}

// Convert the visible frame back to pixels in the EXIF-oriented bitmap.
export function sourceRect(crop: Crop, size: Size) {
  let rect = crop;
  if (crop.flipX) rect = flip(rect, size, "flipX");
  if (crop.flipY) rect = flip(rect, size, "flipY");
  for (let i = 0; i < 3 && rect.turns !== 0; i++) rect = rotate(rect, size);
  return rect;
}

export function sameCrop(a: Crop, b: Crop) {
  return (
    a.x === b.x &&
    a.y === b.y &&
    a.width === b.width &&
    a.height === b.height &&
    a.turns === b.turns &&
    !!a.flipX === !!b.flipX &&
    !!a.flipY === !!b.flipY &&
    channels.every(
      (key) =>
        (a.adjustments ?? neutral)[key] === (b.adjustments ?? neutral)[key],
    )
  );
}

export function record(history: History, crop: Crop): History {
  if (sameCrop(history.steps[history.index], crop)) return history;
  return {
    steps: [...history.steps.slice(0, history.index + 1), crop],
    index: history.index + 1,
  };
}

function clamp(value: number, max: number, min = 0) {
  return Math.max(min, Math.min(max, Math.round(value)));
}

export function fit(
  crop: Crop,
  size: Size,
  width: number,
  height: number,
  cx = crop.x + crop.width / 2,
  cy = crop.y + crop.height / 2,
): Crop {
  const bounds = oriented(size, crop.turns);
  width = clamp(width, bounds.width, 1);
  height = clamp(height, bounds.height, 1);
  return {
    ...crop,
    width,
    height,
    x: clamp(cx - width / 2, bounds.width - width),
    y: clamp(cy - height / 2, bounds.height - height),
  };
}

export function scaleFrame(
  crop: Crop,
  size: Size,
  ratio: number,
  zoom: number,
) {
  const bounds = oriented(size, crop.turns);
  const width = Math.min(bounds.width, bounds.height * ratio) / zoom;
  return fit(crop, size, width, width / ratio);
}

export type Corner = "nw" | "ne" | "sw" | "se";

// Keep the opposite corner fixed, even if the pointer crosses it.
export function resizeCorner(
  frame: Crop,
  size: Size,
  corner: Corner,
  dx: number,
  dy: number,
): Crop {
  const bounds = oriented(size, frame.turns);
  const west = corner.endsWith("w"),
    north = corner.startsWith("n");
  const right = frame.x + frame.width,
    bottom = frame.y + frame.height;
  const x = west ? clamp(frame.x + dx, right - 1) : frame.x;
  const y = north ? clamp(frame.y + dy, bottom - 1) : frame.y;
  return {
    ...frame,
    x,
    y,
    width: west ? right - x : clamp(frame.width + dx, bounds.width - x, 1),
    height: north ? bottom - y : clamp(frame.height + dy, bounds.height - y, 1),
  };
}
