import { expect, it } from "vitest";
import {
  maskEdge,
  modelInput,
  subjectMask,
} from "../../src/lib/image-processing/subject-mask";
import { checkPhoto } from "../../src/lib/image-processing/still-photo";
import { cutout } from "../../src/lib/image-processing/background";
const area = maskEdge ** 2;
it("packs normalized RGB channels in separate planes", () => {
  const pixels = new Uint8ClampedArray(area * 4);
  pixels.set([255, 0, 127, 255]);
  const input = modelInput(pixels);
  expect(input.length).toBe(area * 3);
  expect(input[0]).toBeCloseTo((1 - 0.485) / 0.229);
  expect(input[area]).toBeCloseTo(-0.456 / 0.224);
  expect(input[2 * area]).toBeCloseTo((127 / 255 - 0.406) / 0.225);
});
it("preserves partial alpha and rejects masks without contrast", () => {
  const scores = new Float32Array(area);
  expect(subjectMask(scores)).toBeNull();
  scores.fill(1);
  expect(subjectMask(scores)).toBeNull();
  scores.set([0, 0.5, 1]);
  const mask = subjectMask(scores)!;
  expect([mask[3], mask[7], mask[11]]).toEqual([0, 128, 255]);
  scores[4] = NaN;
  expect(() => subjectMask(scores)).toThrow();
  expect(() => subjectMask(new Float32Array(0))).toThrow();
});
it("rejects unsupported files and cancellation before decoding", async () => {
  const file = new File(["bad"], "photo.png", { type: "image/png" });
  expect(await checkPhoto(file)).toBeTruthy();
  await expect(cutout(file, AbortSignal.abort())).rejects.toMatchObject({
    name: "AbortError",
  });
  Object.defineProperty(file, "size", { value: 32 * 1024 * 1024 + 1 });
  expect(await checkPhoto(file)).toBe("inputTooLarge");
});
