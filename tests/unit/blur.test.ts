import { expect, it } from "vitest";
import {
  activeEdits,
  exportEdits,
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

it("rebuilds a rejected PNG from edited pixels without metadata", async () => {
  const { verifiedPng } =
    await import("../../src/lib/image-processing/photo-privacy");
  const { inflateSync } = await import("node:zlib");
  const original = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
    "base64",
  );
  const extra = Buffer.alloc(19);
  extra.writeUInt32BE(7);
  extra.write("tEXtprivate", 4);
  const unsafe = new Blob(
    [original.subarray(0, 33), extra, original.subarray(33)],
    { type: "image/png" },
  );
  const canvas = {
    width: 1,
    height: 1,
    toBlob: (done: BlobCallback) => done(unsafe),
    getContext: () => ({
      getImageData: () => ({ data: new Uint8ClampedArray([0, 0, 0, 255]) }),
    }),
  } as unknown as HTMLCanvasElement;
  const png = await exportEdits(canvas, new AbortController().signal);
  const bytes = Buffer.from(await png.arrayBuffer());
  expect(verifiedPng(bytes, 1, 1)).toBe(true);
  expect(bytes.includes("private")).toBe(false);
  expect(inflateSync(bytes.subarray(41, 41 + bytes.readUInt32BE(33)))).toEqual(
    Buffer.from([0, 0, 0, 0, 255]),
  );
});

it("stops reading edited pixels on cancellation between strips", async () => {
  const controller = new AbortController();
  let reads = 0;
  const canvas = {
    width: 1024,
    height: 512,
    toBlob: () => {
      throw Error("Encoder unavailable");
    },
    getContext: () => ({
      getImageData: () => {
        reads++;
        setTimeout(() => controller.abort(), 0);
        return { data: new Uint8ClampedArray(1024 * 256 * 4) };
      },
    }),
  } as unknown as HTMLCanvasElement;
  await expect(exportEdits(canvas, controller.signal)).rejects.toMatchObject({
    name: "AbortError",
  });
  expect(reads).toBe(1);
});
