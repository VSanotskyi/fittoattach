import { fit, original, scaleFrame, type Size, type Crop } from "./crop";

export const portraitPresets = {
  square: { width: 600, height: 600 },
  portrait: { width: 413, height: 531 },
};
export type Preset = keyof typeof portraitPresets | "custom";

export function portraitSize(preset: Preset, width: string, height: string) {
  if (preset !== "custom") return portraitPresets[preset];
  const valid = (value: string) =>
    /^\d{1,4}$/.test(value) && Number(value) >= 32 && Number(value) <= 4000;
  if (valid(width) && valid(height))
    return { width: Number(width), height: Number(height) };
}

export function portraitLimit(kb: string) {
  if (/^\d{1,5}$/.test(kb) && Number(kb) > 0 && Number(kb) <= 10000)
    return Number(kb) * 1000;
}

// Always start with the original pixels. Move the crop opposite to the drag
// so the portrait follows the pointer and never exposes blank margins.
export function portraitFrame(
  source: Size,
  output: Size,
  zoom: number,
  center?: { x: number; y: number },
) {
  const frame = scaleFrame(
    original(source),
    source,
    output.width / output.height,
    zoom / 100,
  );
  return center
    ? fit(frame, source, frame.width, frame.height, center.x, center.y)
    : frame;
}

export function panPortrait(source: Size, frame: Crop, dx: number, dy: number) {
  const next = fit(
    frame,
    source,
    frame.width,
    frame.height,
    frame.x + frame.width * (0.5 - dx),
    frame.y + frame.height * (0.5 - dy),
  );
  return { x: next.x + next.width / 2, y: next.y + next.height / 2 };
}
