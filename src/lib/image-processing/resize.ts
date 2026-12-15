import type { Size } from "./crop";

export type Resize =
  | { mode: "percent" | "width" | "height"; value: number }
  | { mode: "fit" | "stretch"; width: number; height: number };

export const defaultResize = { mode: "percent", value: 50 } as const;
const scaled = (n: number) => Math.max(1, Math.round(n));

// A fixed box may add margins. Width, height and percent are relative
// to the current oriented crop, never to a previous compressed result.
export function resizePlan(source: Size, resize: Resize) {
  let width: number, height: number;
  if ("value" in resize) {
    const { mode, value } = resize;
    if (
      !Number.isSafeInteger(value) ||
      value < 1 ||
      (mode === "percent" && value > 400)
    )
      return;
    const scale = value / (mode === "percent" ? 100 : source[mode]);
    width = scaled(source.width * scale);
    height = scaled(source.height * scale);
  } else {
    ({ width, height } = resize);
  }
  if (
    ![width, height].every(
      (n) => Number.isSafeInteger(n) && n >= 1 && n <= 8192,
    ) ||
    width * height > 16_000_000
  )
    return;
  const ratio = Math.min(width / source.width, height / source.height);
  const drawWidth =
    resize.mode === "fit" ? scaled(source.width * ratio) : width;
  const drawHeight =
    resize.mode === "fit" ? scaled(source.height * ratio) : height;
  return { width, height, drawWidth, drawHeight };
}
