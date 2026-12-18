import {
  degrees,
  LineCapStyle,
  LineJoinStyle,
  popGraphicsState,
  pushGraphicsState,
  rgb,
  setLineJoin,
} from "pdf-lib";
import { pdfError, readSource, savePdf } from "./pdf-edit";
import {
  inkBounds,
  inkPath,
  signatureBox,
  type InkBounds,
  type Position,
  type Stroke,
} from "./signature";

export type PageView = { box: number[]; rotation: number };

export function inkTransform(
  { box: [left, bottom, right, top], rotation }: PageView,
  position: Position,
  bounds: InkBounds,
) {
  const [width, height] =
    rotation % 180
      ? [top - bottom, right - left]
      : [right - left, top - bottom];
  if (!(width > 0 && height > 0 && Number.isFinite(width + height))) return;
  const box = signatureBox(position, width / height, bounds);
  const u = box.left * width,
    v = box.top * height;
  // Undo the PDF viewer rotation around the visible crop box.
  const scale = (box.width * width) / bounds.width;
  switch (rotation) {
    case 0:
      return { x: left + u, y: top - v, scale };
    case 90:
      return { x: left + v, y: bottom + u, scale };
    case 180:
      return { x: right - u, y: bottom + v, scale };
    case 270:
      return { x: right - v, y: top - u, scale };
  }
}

export async function signPdf(
  file: File,
  number: number,
  view: PageView,
  strokes: Stroke[],
  position: Position,
  signal: AbortSignal,
) {
  try {
    const bounds = inkBounds(strokes);
    if (!bounds) return "invalid";
    const path = inkPath(strokes, bounds);
    const transform = inkTransform(view, position, bounds);
    if (!transform) return "invalid";
    const source = await readSource(file, signal);
    if (typeof source === "string") return source;
    const page = source.getPages()[number - 1];
    if (!page) return "pages";
    page.pushOperators(pushGraphicsState(), setLineJoin(LineJoinStyle.Round));
    page.drawSvgPath(path, {
      ...transform,
      rotate: degrees(view.rotation),
      borderColor: rgb(0.08, 0.16, 0.35),
      borderWidth: 2,
      borderLineCap: LineCapStyle.Round,
    });
    page.pushOperators(popGraphicsState());
    return await savePdf(source, "signed.pdf", signal);
  } catch (error) {
    return pdfError(error, signal);
  }
}
