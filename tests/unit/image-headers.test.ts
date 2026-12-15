import { expect, it } from "vitest";
import { inspectImage } from "../../src/lib/image-processing/inspect";

// Synthetic headers exercise the pre-decode size and animation checks.
function webp(kind: string, payload: number[]) {
  const data = Buffer.alloc(20 + payload.length + (payload.length % 2));
  data.write("RIFF");
  data.writeUInt32LE(data.length - 8, 4);
  data.write("WEBP" + kind, 8);
  data.writeUInt32LE(payload.length, 16);
  data.set(payload, 20);
  return data;
}

it("reads both lossy and lossless WebP dimensions including odd chunk padding", () => {
  const lossy = webp("VP8 ", [0, 0, 0, 0x9d, 1, 0x2a, 20, 0, 10, 0]);
  const lossless = webp("VP8L", [0x2f, 19, 0x40, 2, 0]);
  for (const bytes of [lossy, lossless]) {
    expect(inspectImage(bytes)).toEqual({
      mime: "image/webp",
      width: 20,
      height: 10,
      animated: false,
    });
    expect(inspectImage(bytes.subarray(0, -1))).toBe("invalidImage");
  }
});

it("checks WebP frame offsets against the declared canvas and requires a frame", () => {
  const canvas = webp("VP8X", [2, 0, 0, 0, 9, 0, 0, 9, 0, 0]);
  expect(inspectImage(canvas)).toBe("invalidImage");
  const frame = webp("ANMF", [5, 0, 0, 2, 0, 0, 7, 0, 0, 5, 0, 0, 0, 0, 0, 0]);
  const image = Buffer.concat([canvas, frame.subarray(12)]);
  image.writeUInt32LE(image.length - 8, 4);
  expect(inspectImage(image)).toEqual({
    mime: "image/webp",
    animated: true,
    width: 18,
    height: 10,
  });
  image.writeUInt32LE(100, 16);
  expect(inspectImage(image)).toBe("invalidImage");
});

it("counts GIF frames and rejects truncated palettes and missing trailers", () => {
  const header = Buffer.from("GIF89a");
  const screen = [1, 0, 1, 0, 0x80, 0, 0, 0, 0, 0, 255, 255, 255];
  const extension = [0x21, 0xf9, 4, 0, 0, 0, 0, 0];
  const frame = [0x2c, 2, 0, 1, 0, 1, 0, 1, 0, 0, 2, 2, 0x44, 1, 0];
  const gif = (...chunks: number[]) =>
    Buffer.concat([header, Buffer.from(chunks)]);
  expect(inspectImage(gif(...screen, ...frame, 0x3b))).toMatchObject({
    mime: "image/gif",
    width: 3,
    height: 2,
    animated: false,
  });
  expect(
    inspectImage(gif(...screen, ...frame, ...extension, ...frame, 0x3b)),
  ).toMatchObject({ animated: true });
  for (const bytes of [
    gif(...screen.slice(0, -1)),
    gif(...screen, ...frame),
    gif(...screen, 0x21),
    gif(...screen, 0x2c),
    gif(...screen, 0x3b),
    gif(...screen, 0xff),
  ])
    expect(inspectImage(bytes)).toBe("invalidImage");
});

it("handles top-down and legacy BMP dimensions and rejects overlapping pixel data", () => {
  const bmp = Buffer.alloc(60);
  bmp.write("BM");
  bmp.writeUInt32LE(54, 10);
  bmp.writeUInt32LE(40, 14);
  bmp.writeInt32LE(42, 18);
  bmp.writeInt32LE(-12, 22);
  expect(inspectImage(bmp)).toEqual({
    mime: "image/bmp",
    width: 42,
    height: 12,
  });
  bmp.writeUInt32LE(26, 10);
  expect(inspectImage(bmp)).toBe("invalidImage");
  bmp.writeUInt32LE(12, 14);
  bmp.writeUInt16LE(12, 20);
  expect(inspectImage(bmp)).toEqual({
    mime: "image/bmp",
    width: 42,
    height: 12,
  });
});

it.each(["LE", "BE"] as const)(
  "checks %s EXIF orientation without trusting an invalid directory offset",
  (order) => {
    const jpeg = Buffer.from(
      "ffd8ffe10022457869660000" +
        "00".repeat(26) +
        "ffc0000808000a001401ffda0002ffd9",
      "hex",
    );
    const tiff = jpeg.subarray(12);
    tiff.write(order === "LE" ? "II" : "MM");
    const le = order === "LE";
    const view = new DataView(tiff.buffer, tiff.byteOffset, tiff.byteLength);
    view.setUint16(2, 42, le);
    view.setUint32(4, 8, le);
    view.setUint16(8, 1, le);
    view.setUint16(10, 0x112, le);
    view.setUint16(12, 3, le);
    view.setUint32(14, 1, le);
    view.setUint16(18, 6, le);
    expect(inspectImage(jpeg)).toMatchObject({
      width: 20,
      height: 10,
      swapsAxes: true,
    });
    view.setUint32(4, 0xffffffff, le);
    expect(inspectImage(jpeg)).toMatchObject({ swapsAxes: false });
  },
);
