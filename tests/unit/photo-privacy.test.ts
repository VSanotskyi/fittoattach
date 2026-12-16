import { expect, it } from "vitest";
import {
  hasGpsTag,
  verifiedPng,
} from "../../src/lib/image-processing/photo-privacy";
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
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
    "base64",
  );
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
