import { expect, it, vi } from "vitest";
import {
  cleanPhoto,
  hasGpsTag,
  verifiedPng,
} from "../../src/lib/image-processing/photo-privacy";
const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
  "base64",
);
it("rejects truncated and non-GPS EXIF directories", () => {
  for (const hex of [
    "",
    "49492a00",
    "49492a00ffffffff",
    "4d4d002a0000000800018825",
    "49492a00080000000100120103000100000006000000",
  ]) {
    const bytes = Buffer.from(hex, "hex");
    expect(
      hasGpsTag(new DataView(bytes.buffer, bytes.byteOffset, bytes.length)),
    ).toBe(false);
  }
  const bytes = Buffer.from(
    "4d4d002a00000008000188250004000000010000001a",
    "hex",
  );
  expect(
    hasGpsTag(new DataView(bytes.buffer, bytes.byteOffset, bytes.length)),
  ).toBe(true);
});
it("blocks PNG exports with metadata, unexpected dimensions or trailing data", () => {
  expect(verifiedPng(png, 1, 1)).toBe(true);
  expect(verifiedPng(png, 1, 2)).toBe(false);
  expect(verifiedPng(png.subarray(0, -4), 1, 1)).toBe(false);
  expect(verifiedPng(Buffer.concat([png, Buffer.from("private")]), 1, 1)).toBe(
    false,
  );
  for (const tag of ["eXIf", "iTXt", "tEXt", "zTXt"]) {
    const chunk = Buffer.alloc(12);
    chunk.write(tag, 4);
    expect(
      verifiedPng(
        Buffer.concat([png.subarray(0, 33), chunk, png.subarray(33)]),
        1,
        1,
      ),
    ).toBe(false);
  }
});

it.each([
  "success",
  "oversized",
  "context",
  "wrong type",
  "missing blob",
  "wrong dimensions",
  "cancel before draw",
  "cancel during encoding",
])("handles %s and releases the bitmap and canvas", async (scenario) => {
  const controller = new AbortController();
  const bitmap = {
    width: scenario === "oversized" ? 5000 : 1,
    height: scenario === "oversized" ? 4000 : 1,
    close: vi.fn(),
  };
  const drawImage = vi.fn();
  const canvas = {
    width: 300,
    height: 150,
    getContext: () => (scenario === "context" ? null : { drawImage }),
    toBlob(callback: BlobCallback) {
      if (scenario === "cancel during encoding") controller.abort();
      callback(
        scenario === "missing blob"
          ? null
          : new Blob([png], {
              type: scenario === "wrong type" ? "image/jpeg" : "image/png",
            }),
      );
    },
  };
  if (scenario === "wrong dimensions") bitmap.width = 2;
  if (scenario === "cancel before draw") controller.abort();
  vi.stubGlobal("createImageBitmap", vi.fn().mockResolvedValue(bitmap));
  vi.stubGlobal("document", { createElement: () => canvas });
  try {
    const result = cleanPhoto(
      new File(["test"], "source.jpg"),
      controller.signal,
    );
    if (scenario.startsWith("cancel"))
      await expect(result).rejects.toMatchObject({ name: "AbortError" });
    else if (scenario === "success") {
      const output = await result;
      expect(output).toBeInstanceOf(Blob);
      expect(drawImage).toHaveBeenCalledWith(bitmap, 0, 0);
    } else
      await expect(result).resolves.toBe(
        scenario === "oversized" ? "pixels" : "failed",
      );
    expect(bitmap.close).toHaveBeenCalledOnce();
    expect([canvas.width, canvas.height]).toEqual([0, 0]);
  } finally {
    vi.unstubAllGlobals();
  }
});
