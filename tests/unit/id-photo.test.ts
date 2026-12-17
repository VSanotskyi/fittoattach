import { expect, it } from "vitest";
import {
  portraitSize,
  portraitLimit,
  portraitFrame,
  panPortrait,
} from "@/lib/image-processing/id-photo";
it("validates presets and inclusive pixel and decimal KB boundaries", () => {
  expect(portraitSize("portrait", "", "")).toEqual({ width: 413, height: 531 });
  expect(portraitSize("square", "", "")).toEqual({ width: 600, height: 600 });
  expect(portraitSize("custom", "32", "4000")).toEqual({
    width: 32,
    height: 4000,
  });
  for (const n of ["", "-1", "31", "4001", "1.5", "2e2", "45px"]) {
    expect(portraitSize("custom", n, "600")).toBeUndefined();
    expect(portraitSize("custom", "600", n)).toBeUndefined();
  }
  expect(portraitLimit("1")).toBe(1000);
  expect(portraitLimit("10000")).toBe(10000000);
  for (const kb of ["0", "10001", "", "1.5", "1e3", " 45", "-25"])
    expect(portraitLimit(kb)).toBeUndefined();
});
it("keeps the frame inside the original pixels when panning and zooming", () => {
  const src = { width: 800, height: 600 },
    size = { width: 600, height: 600 };
  const base = portraitFrame(src, size, 100);
  expect(base).toMatchObject({ width: 600, height: 600, x: 100, y: 0 });
  const frame = portraitFrame(src, size, 200, panPortrait(src, base, 1, -1));
  expect(frame).toMatchObject({ width: 300, height: 300, x: 150, y: 150 });
  expect(
    portraitFrame(src, size, 200, panPortrait(src, frame, -4, 4)),
  ).toMatchObject({ x: 500, y: 0 });
  expect(
    portraitFrame(src, size, 200, panPortrait(src, frame, 4, -4)),
  ).toMatchObject({ x: 0, y: 300 });
  expect(portraitFrame(src, { width: 413, height: 531 }, 100)).toMatchObject({
    x: 167,
    y: 0,
    width: 467,
    height: 600,
  });
});
