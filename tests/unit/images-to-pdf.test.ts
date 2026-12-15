import { it, expect } from "vitest";
import {
  placement,
  imagesToPdf,
  pageBudget,
  type Layout,
} from "../../src/lib/images-to-pdf";
const layout: Layout = { paper: "A4", orientation: "auto", margin: 10 };
const image = new Blob(
  [
    new Uint8Array([
      255, 216, 255, 192, 0, 8, 8, 0, 10, 0, 20, 1, 255, 218, 0, 2, 255, 217,
    ]),
  ],
  { type: "image/jpeg" },
);
it("fits landscape, portrait and native pages without distortion", () => {
  for (const paper of ["A4", "A5", "Letter", "original"] as const) {
    const box = placement(800, 400, { ...layout, paper });
    expect(box.w).toBeGreaterThan(box.h);
    expect(box.width / box.height).toBeCloseTo(2);
    expect(box.x).toBeCloseTo((10 * 72) / 25.4);
    expect(box.height + 2 * box.y).toBeCloseTo(box.h);
    const portrait = placement(800, 400, {
      ...layout,
      paper,
      orientation: "portrait",
    });
    expect(portrait.w).toBeLessThan(portrait.h);
  }
  expect(
    placement(800, 400, { ...layout, paper: "original", margin: 0 }),
  ).toMatchObject({ w: 600, h: 300, x: 0, y: 0 });
});
it("uses binary byte offsets for every object and fits the reserved overhead", async () => {
  const signal = new AbortController().signal;
  const file = await imagesToPdf(Array(20).fill(image), layout, 500000, signal);
  expect(file.size - 20 * image.size).toBeLessThan(
    500000 - pageBudget(500000, 20) * 20,
  );
  const pdf = Buffer.from(await file.arrayBuffer()).toString("latin1");
  const offset = Number(pdf.match(/startxref\n(\d+)/)?.[1]);
  expect(pdf.slice(offset)).toMatch(/^xref\n0 63/);
  const rows = Array.from(pdf.matchAll(/(\d{10}) 00000 n /g));
  expect(rows).toHaveLength(62);
  rows.forEach((row, i) =>
    expect(pdf.slice(Number(row[1]))).toMatch(
      new RegExp("^" + (i + 1) + " 0 obj"),
    ),
  );
});
it("rejects invalid inputs, oversized output and cancellation", async () => {
  const controller = new AbortController();
  await expect(imagesToPdf([], layout, 1, controller.signal)).rejects.toThrow();
  await expect(
    imagesToPdf([new Blob()], layout, 100000, controller.signal),
  ).rejects.toThrow();
  await expect(
    imagesToPdf([image], layout, 100, controller.signal),
  ).rejects.toThrow(/limit/);
  controller.abort();
  await expect(
    imagesToPdf([image], layout, 100000, controller.signal),
  ).rejects.toMatchObject({ name: "AbortError" });
});
