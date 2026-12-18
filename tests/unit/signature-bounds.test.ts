import { expect, it } from "vitest";
import { inkBounds, inkPath, signatureBox } from "@/lib/signature";
import { inkTransform } from "@/lib/sign-pdf";

it("keeps dots and degenerate strokes visible with a minimum padded frame", () => {
  expect(inkBounds([])).toBeUndefined();
  expect(inkBounds([[]])).toBeUndefined();
  const strokes = [
    [
      { x: 0, y: 0 },
      { x: 0, y: 0 },
    ],
  ];
  const bounds = inkBounds(strokes)!;
  expect(bounds).toEqual({ x: -10, y: -10, width: 20, height: 20 });
  expect(inkPath(strokes, bounds)).toBe("M10 10L10 10L10.01 10");
});

it("includes padding beyond the pad edges and normalizes all strokes", () => {
  const strokes = [
    [
      { x: 0, y: 0 },
      { x: 300, y: 100 },
    ],
    [{ x: 150, y: 50 }],
  ];
  const bounds = inkBounds(strokes)!;
  expect(bounds).toEqual({ x: -4, y: -4, width: 308, height: 108 });
  expect(inkPath(strokes, bounds)).toBe("M4 4L304 104 M154 54L154.01 54");
});

it("scales proportionally and keeps the padded frame on the page", () => {
  const bounds = { x: 10, y: 10, width: 100, height: 50 };
  const small = signatureBox({ x: 100, y: 100, size: 20 }, 1, bounds);
  const large = signatureBox({ x: 100, y: 100, size: 40 }, 1, bounds);
  expect(small.width).toBeCloseTo(0.2);
  expect(small.height).toBeCloseTo(0.1);
  expect(large.width).toBeCloseTo(2 * small.width);
  expect(large.height).toBeCloseTo(2 * small.height);
  expect(large.left + large.width).toBeCloseTo(1);
  expect(large.top + large.height).toBeCloseTo(1);
});

it.each([0, 90, 180, 270])(
  "maps a moved, scaled frame through %i degree rotation",
  (rotation) => {
    const bounds = { x: -4, y: -4, width: 108, height: 58 };
    const position = { x: 37, y: 64, size: 35 };
    const view = { box: [10, 20, 210, 320], rotation };
    const width = rotation % 180 ? 300 : 200;
    const height = rotation % 180 ? 200 : 300;
    const box = signatureBox(position, width / height, bounds);
    const result = inkTransform(view, position, bounds)!;
    const u = box.left * width;
    const v = box.top * height;
    const origins = [
      [10 + u, 320 - v],
      [10 + v, 20 + u],
      [210 - u, 20 + v],
      [210 - v, 320 - u],
    ];
    expect(result.x).toBeCloseTo(origins[rotation / 90][0]);
    expect(result.y).toBeCloseTo(origins[rotation / 90][1]);
    expect(result.scale).toBeCloseTo((box.width * width) / bounds.width);
  },
);
