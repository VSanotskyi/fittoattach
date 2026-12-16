import { expect, it } from "vitest";
import {
  activeEdits,
  selection,
  keyboardArea,
  type Edit,
} from "../../src/lib/image-processing/blur";
it("normalizes reverse drags and keeps keyboard edits inside the image", () => {
  const area = selection({ x: 1, y: 0.75 }, { x: 0.25, y: 0.25 });
  expect(area).toEqual({ x: 0.25, y: 0.25, width: 0.75, height: 0.5 });
  expect(keyboardArea(area, 1, -1, false)).toEqual({ ...area, y: 0 });
  expect(keyboardArea(area, 1, -1, true)).toEqual({ ...area, height: 0.01 });
});
it("undoes a reset without replaying edits beyond the cursor", () => {
  const a: Edit = { mode: "blur", x: 0, y: 0, width: 0.5, height: 0.5 };
  const b: Edit = { ...a, mode: "cover" };
  const events = [a, b, null, b];
  expect(activeEdits(events, 4)).toEqual([b]);
  expect(activeEdits(events, 3)).toEqual([]);
  expect(activeEdits(events, 2)).toEqual([a, b]);
  expect(activeEdits(events, 0)).toEqual([]);
});
