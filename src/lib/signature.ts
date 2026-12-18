export type Position = { x: number; y: number; size: number };
export type Point = { x: number; y: number };
export type Stroke = Point[];
export type InkBounds = { x: number; y: number; width: number; height: number };
export const padWidth = 300;
export const padHeight = 100;

// Padding includes the round stroke cap; a minimum frame keeps a dot usable.
const padding = 4;
const minExtent = 20;

export function inkBounds(strokes: Stroke[]): InkBounds | undefined {
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;
  for (const stroke of strokes) {
    for (const { x, y } of stroke) {
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    }
  }
  if (minX === Infinity) return;
  const width = Math.max(maxX - minX + 2 * padding, minExtent);
  const height = Math.max(maxY - minY + 2 * padding, minExtent);
  return {
    x: (minX + maxX - width) / 2,
    y: (minY + maxY - height) / 2,
    width,
    height,
  };
}

export function inkPath(strokes: Stroke[], origin: Point = { x: 0, y: 0 }) {
  return strokes
    .filter((stroke) => stroke.length > 0)
    .map((stroke) => {
      const points = stroke.map(({ x, y }) => ({
        x: x - origin.x,
        y: y - origin.y,
      }));
      const first = points[0];
      if (points.every(({ x, y }) => x === first.x && y === first.y)) {
        points.push({ x: first.x + 0.01, y: first.y });
      }
      return "M" + points.map(({ x, y }) => x + " " + y).join("L");
    })
    .join(" ");
}

// Slider values cover the available travel, keeping padded ink on paper.
export function signatureBox(
  position: Position,
  aspect: number,
  bounds: InkBounds,
) {
  const width = Math.min(
    position.size / 100,
    bounds.width / bounds.height / aspect,
  );
  const height = (width * aspect * bounds.height) / bounds.width;
  return {
    left: ((1 - width) * position.x) / 100,
    top: ((1 - height) * position.y) / 100,
    width,
    height,
  };
}
