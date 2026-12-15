import { expect, it } from "vitest";
import { resizePlan, type Resize } from "../../src/lib/image-processing/resize";
const source = { width: 800, height: 600 };
it("derives proportional sizes from the edited frame", () => {
  expect(resizePlan(source, { mode: "width", value: 401 })).toMatchObject({
    width: 401,
    height: 301,
  });
  expect(resizePlan(source, { mode: "height", value: 300 })).toMatchObject({
    width: 400,
    height: 300,
  });
  expect(resizePlan(source, { mode: "percent", value: 125 })).toMatchObject({
    width: 1000,
    height: 750,
  });
  expect(
    resizePlan({ width: 1, height: 200 }, { mode: "percent", value: 1 }),
  ).toMatchObject({ width: 1, height: 2 });
});
it("fits without cropping or stretches only on request", () => {
  const size = { width: 600, height: 600 };
  expect(resizePlan(source, { ...size, mode: "fit" })).toEqual({
    ...size,
    drawWidth: 600,
    drawHeight: 450,
  });
  expect(resizePlan(source, { ...size, mode: "stretch" })).toEqual({
    ...size,
    drawWidth: 600,
    drawHeight: 600,
  });
});
it("bounds the derived canvas as well as inputs", () => {
  const bad: Resize[] = [
    { mode: "height", value: 8192 },
    { mode: "percent", value: 401 },
    { mode: "width", value: 0 },
    { mode: "percent", value: 1.1 },
    { mode: "fit", width: 4001, height: 4000 },
    { mode: "stretch", width: 1, height: 8193 },
  ];
  for (const settings of bad)
    expect(resizePlan(source, settings)).toBeUndefined();
  expect(
    resizePlan(source, { mode: "fit", width: 4000, height: 4000 }),
  ).toBeDefined();
});
