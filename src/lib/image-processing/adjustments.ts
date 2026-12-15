export const neutral = {
  brightness: 0,
  contrast: 0,
  saturation: 0,
  warmth: 0,
};
export type Adjustments = typeof neutral;
export const channels = Object.keys(neutral) as (keyof Adjustments)[];

// Both preview and export start from unadjusted pixels. Work in strips to
// avoid allocating another full-resolution bitmap for large PNGs.
export function adjustColors(
  ctx: CanvasRenderingContext2D,
  settings = neutral,
) {
  if (channels.every((key) => settings[key] === 0)) return;
  const { width, height } = ctx.canvas;
  const saturation = 1 + settings.saturation / 100;
  const contrast = 1 + settings.contrast / 100;
  const offset = 128 * (1 - contrast) + settings.brightness * 1.28;
  const warmth = settings.warmth * 0.5;
  for (let y = 0; y < height; y += 128) {
    const strip = ctx.getImageData(0, y, width, Math.min(128, height - y));
    const pixels = strip.data;
    for (let i = 0; i < pixels.length; i += 4) {
      const r = pixels[i],
        g = pixels[i + 1],
        b = pixels[i + 2];
      const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      const base = offset + luma * (1 - saturation) * contrast;
      pixels[i] = base + r * saturation * contrast + warmth;
      pixels[i + 1] = base + g * saturation * contrast;
      pixels[i + 2] = base + b * saturation * contrast - warmth;
    }
    ctx.putImageData(strip, 0, y);
  }
}
