export type Mark = {
  text: string;
  logo?: File;
  color: string;
  size: number;
  transparency: number;
  angle: number;
  repeat: boolean;
  x: number;
  y: number;
};

export const defaultMark: Mark = {
  text: "",
  color: "#ffffff",
  size: 32,
  transparency: 25,
  angle: 0,
  repeat: false,
  x: 0.5,
  y: 0.5,
};

function positions(
  length: number,
  extent: number,
  padding: number,
  center: number,
  repeat: boolean,
) {
  if (!repeat) {
    const inset = padding + extent / 2;
    return [Math.max(inset, Math.min(length - inset, length * center))];
  }
  // Limit the work for tiny logos and panoramic photos.
  const count = Math.max(
    1,
    Math.min(10, Math.floor(length / (extent + 2 * padding))),
  );
  return Array.from({ length: count }, (_, i) => ((i + 0.5) * length) / count);
}

// Preview and export use the same normalized geometry, without resizing the source.
export function renderWatermark(
  canvas: HTMLCanvasElement,
  photo: ImageBitmap,
  mark: Mark,
  logo?: ImageBitmap,
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error("Canvas unavailable");
  const { width, height } = canvas;
  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(photo, 0, 0, width, height);
  const text = mark.text.trim();
  if ((!logo && !text) || mark.size <= 0 || mark.transparency >= 100) return;

  ctx.save();
  try {
    let w, h, left, top;
    if (logo) {
      w = logo.width;
      h = logo.height;
      left = -w / 2;
      top = -h / 2;
    } else {
      // Measure ink at a fixed font size so accents and descenders stay inside
      // the same rotated bounds at both resolutions.
      ctx.font = "bold 100px sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      const m = ctx.measureText(text);
      w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
      h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
      left = m.actualBoundingBoxLeft - w / 2;
      top = m.actualBoundingBoxAscent - h / 2;
    }
    if (!(w > 0 && h > 0)) throw Error("Empty watermark");
    const angle = (mark.angle * Math.PI) / 180;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const rotatedWidth = w * Math.abs(cos) + h * Math.abs(sin);
    const rotatedHeight = h * Math.abs(cos) + w * Math.abs(sin);
    const padding = Math.min(width, height) * 0.025;
    const scale = Math.min(
      ((mark.size / 100) * width) / w,
      (width - 2 * padding) / rotatedWidth,
      (height - 2 * padding) / rotatedHeight,
    );
    const alpha = Math.min(1, (100 - mark.transparency) / 100);
    if (logo) {
      ctx.globalAlpha = alpha;
    } else {
      // Encode alpha in the glyph color rather than relying on globalAlpha
      // for text with shadows. The color input supplies a six-digit hex value.
      const channel = Math.round(alpha * 255)
        .toString(16)
        .padStart(2, "0");
      ctx.fillStyle = mark.color + channel;
      ctx.shadowColor = `rgba(0,0,0,${0.7 * alpha})`;
      ctx.shadowBlur = Math.min(h * scale * 0.12, padding);
      ctx.shadowOffsetY = ctx.shadowBlur / 2;
    }
    const xs = positions(
      width,
      rotatedWidth * scale,
      padding,
      mark.x,
      mark.repeat,
    );
    const ys = positions(
      height,
      rotatedHeight * scale,
      padding,
      mark.y,
      mark.repeat,
    );
    const a = scale * cos;
    const b = scale * sin;
    for (const x of xs)
      for (const y of ys) {
        ctx.setTransform(a, b, -b, a, x, y);
        if (logo) ctx.drawImage(logo, left, top);
        else ctx.fillText(text, left, top);
      }
  } finally {
    ctx.restore();
  }
}
