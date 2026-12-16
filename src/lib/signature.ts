export type Position = { x: number; y: number; size: number };
export type Point = { x: number; y: number };
export type Stroke = Point[];
export const padWidth = 300;
export const padHeight = 100;

export function inkPath(strokes: Stroke[]) {
  return strokes
    .filter((s) => s.length > 1)
    .map((s) => "M" + s.map(({ x, y }) => x + " " + y).join("L"))
    .join(" ");
}

// Slider values cover the available travel, so even the endpoints keep all ink on paper.
export function signatureBox(position: Position, aspect: number) {
  const width = Math.min(position.size / 100, padWidth / padHeight / aspect);
  const height = (width * aspect * padHeight) / padWidth;
  return {
    left: ((1 - width) * position.x) / 100,
    top: ((1 - height) * position.y) / 100,
    width,
    height,
  };
}
