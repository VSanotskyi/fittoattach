import { neutral } from "../../src/lib/image-processing/adjustments";
import { it, expect } from "vitest";
import {
  original,
  flip,
  sameCrop,
  fit,
  scaleFrame,
  rotate,
  resizeCorner,
  sourceRect,
  record,
} from "../../src/lib/image-processing/crop";
const size = { width: 1200, height: 800 };
const full = original(size);
it("keeps all four rotations anchored to the same source pixels", () => {
  const region = fit(full, size, 300, 400, 160, 270);
  let frame = region;
  for (let n = 0; n < 4; n++) {
    frame = rotate(frame, size);
    expect(sourceRect(frame, size)).toEqual(region);
  }
  expect(frame).toEqual(region);
});
it("clamps frames to the rotated bitmap and never produces empty output", () => {
  const rotated = rotate(full, size);
  expect(fit(rotated, size, 5000, 0, -400, 3000)).toEqual({
    x: 0,
    y: 1199,
    width: 800,
    height: 1,
    turns: 1,
  });
  expect(scaleFrame(full, size, 1, 2)).toEqual({
    x: 400,
    y: 200,
    width: 400,
    height: 400,
    turns: 0,
  });
});
it("can undo a reset and discards only the redo branch after an edit", () => {
  const initial = { steps: [full], index: 0 };
  const square = scaleFrame(full, size, 1, 1);
  const edited = record(initial, square);
  expect(record(edited, square)).toBe(edited);
  const reset = record(edited, full);
  expect(reset.steps[reset.index - 1]).toEqual(square);
  const turn = rotate(square, size);
  const branched = record({ ...reset, index: 1 }, turn);
  expect(branched.steps).toEqual([full, square, turn]);
  expect(reset.steps).toEqual([full, square, full]);
});

it("keeps the opposite corner fixed when dragging past it or outside rotated bounds", () => {
  const frame = { x: 100, y: 200, width: 500, height: 800, turns: 1 };
  expect(resizeCorner(frame, size, "nw", 999, 999)).toEqual({
    turns: 1,
    x: 599,
    y: 999,
    width: 1,
    height: 1,
  });
  expect(resizeCorner(frame, size, "se", 999, 999)).toEqual({
    ...frame,
    width: 700,
    height: 1000,
  });
  expect(resizeCorner(frame, size, "ne", 20, -30)).toEqual({
    ...frame,
    y: 170,
    width: 520,
    height: 830,
  });
  expect(resizeCorner(frame, size, "sw", -20, 30)).toEqual({
    ...frame,
    x: 80,
    width: 520,
    height: 830,
  });
});

it("keeps the same source region through reflections, rotation and resizing", () => {
  const region = fit(full, size, 220, 150, 150, 100);
  const corrected = { ...region, adjustments: { ...neutral, contrast: 30 } };
  for (const axis of ["flipX", "flipY"] as const) {
    let frame = flip(corrected, size, axis);
    expect(sameCrop(flip(frame, size, axis), corrected)).toBe(true);
    for (let n = 0; n < 4; n++) {
      frame = rotate(frame, size);
      expect(sourceRect(frame, size)).toMatchObject(corrected);
      expect(resizeCorner(frame, size, "nw", 1, 2).adjustments).toEqual(
        corrected.adjustments,
      );
    }
  }
  expect(sameCrop(region, corrected)).toBe(false);
  expect(sameCrop(region, { ...region, adjustments: neutral })).toBe(true);
});
