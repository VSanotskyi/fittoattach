import { expect, it, vi } from "vitest";
import {
  defaultMark,
  renderWatermark,
} from "../../src/lib/image-processing/watermark";

const photo = { width: 4032, height: 3024 } as ImageBitmap;
const logo = { width: 100, height: 50 } as ImageBitmap;
function surface(width = 800, height = 600) {
  const ctx = {
    clearRect: vi.fn(),
    drawImage: vi.fn(),
    fillText: vi.fn(),
    setTransform: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    measureText: () => ({
      actualBoundingBoxLeft: 2,
      actualBoundingBoxRight: 198,
      actualBoundingBoxAscent: 82,
      actualBoundingBoxDescent: 18,
    }),
    globalAlpha: 1,
    shadowBlur: 0,
    fillStyle: "",
  };
  return {
    ctx,
    canvas: {
      width,
      height,
      getContext: () => ctx,
    } as unknown as HTMLCanvasElement,
  };
}

it("repaints only the base photo when text is cleared", () => {
  const { canvas, ctx } = surface();
  renderWatermark(canvas, photo, { ...defaultMark, text: "  " });
  expect(ctx.clearRect).toHaveBeenCalledWith(0, 0, 800, 600);
  expect(ctx.drawImage).toHaveBeenCalledExactlyOnceWith(photo, 0, 0, 800, 600);
  expect(ctx.fillText).not.toHaveBeenCalled();
});
it.each([1, 4])("centers the ink and scales the same text at %ix", (factor) => {
  const { canvas, ctx } = surface(800 * factor, 600 * factor);
  renderWatermark(canvas, photo, { ...defaultMark, text: "  Автор  " });
  expect(ctx.fillText).toHaveBeenCalledExactlyOnceWith("Автор", -98, 32);
  const [a, , , d, x, y] = ctx.setTransform.mock.calls[0];
  expect(a).toBeCloseTo(1.28 * factor);
  expect(d).toBe(a);
  expect([x, y]).toEqual([400 * factor, 300 * factor]);
  expect(ctx.globalAlpha).toBe(1);
  expect(ctx.fillStyle).toBe("#ffffffbf");
  expect(ctx.shadowBlur).toBeGreaterThan(0);
  expect(ctx.restore).toHaveBeenCalledOnce();
});
it.each([0, 45, -90, 180])(
  "fits all logo corners with edge padding at %i degrees",
  (angle) => {
    const { canvas, ctx } = surface(1000, 200);
    renderWatermark(
      canvas,
      photo,
      { ...defaultMark, text: "unused", angle, size: 90, x: 1, y: 0 },
      logo,
    );
    expect(ctx.globalAlpha).toBe(0.75);
    expect(ctx.fillText).not.toHaveBeenCalled();
    expect(ctx.drawImage).toHaveBeenLastCalledWith(logo, -50, -25);
    const [a, b, c, d, x, y] = ctx.setTransform.mock.calls[0];
    expect(a).toBe(d);
    expect(c).toBeCloseTo(-b);
    expect(Math.atan2(b, a)).toBeCloseTo((angle * Math.PI) / 180);
    expect(x + Math.abs(a) * 50 + Math.abs(c) * 25).toBeCloseTo(995);
    expect(y - Math.abs(b) * 50 - Math.abs(d) * 25).toBeCloseTo(5);
    expect(y).toBeLessThanOrEqual(100.001);
  },
);
it("bounds repeated marks even at tiny sizes", () => {
  const { canvas, ctx } = surface();
  renderWatermark(
    canvas,
    photo,
    { ...defaultMark, repeat: true, size: 1 },
    logo,
  );
  const tiles = ctx.setTransform.mock.calls;
  expect(tiles.length).toBeGreaterThan(1);
  expect(tiles.length).toBeLessThanOrEqual(100);
  expect(new Set(tiles.map(([, , , , x, y]) => [x, y].join(","))).size).toBe(
    tiles.length,
  );
});
it("restores the drawing state if the logo is closed", () => {
  const { canvas, ctx } = surface();
  ctx.drawImage
    .mockImplementationOnce(() => {})
    .mockImplementationOnce(() => {
      throw Error("Closed");
    });
  expect(() => renderWatermark(canvas, photo, defaultMark, logo)).toThrow(
    "Closed",
  );
  expect(ctx.restore).toHaveBeenCalledOnce();
});
