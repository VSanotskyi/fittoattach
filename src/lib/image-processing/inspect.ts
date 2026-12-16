import {
  inspectAdditionalImage,
  type ExifReader,
  type ImageInfo,
} from "./inspect-raster";

const pngSignature = [137, 80, 78, 71, 13, 10, 26, 10];

function exifSwapsAxes(view: DataView, start: number, end: number) {
  // APP1 contains an Exif signature followed by a TIFF header and IFD0.
  if (
    end - start < 14 ||
    view.getUint32(start) !== 0x45786966 ||
    view.getUint16(start + 4) !== 0
  ) {
    return;
  }

  const tiff = start + 6;
  const order = view.getUint16(tiff);
  if (order !== 0x4949 && order !== 0x4d4d) return;
  const littleEndian = order === 0x4949;
  if (view.getUint16(tiff + 2, littleEndian) !== 42) return;
  const directory = tiff + view.getUint32(tiff + 4, littleEndian);
  if (directory < tiff + 8 || directory + 2 > end) return;

  const count = view.getUint16(directory, littleEndian);
  const entries = directory + 2;
  if (entries + count * 12 > end) return;
  for (let index = 0; index < count; index++) {
    const entry = entries + index * 12;
    if (
      view.getUint16(entry, littleEndian) === 0x0112 &&
      view.getUint16(entry + 2, littleEndian) === 3 &&
      view.getUint32(entry + 4, littleEndian) === 1
    ) {
      const orientation = view.getUint16(entry + 8, littleEndian);
      if (orientation >= 1 && orientation <= 8) return orientation >= 5;
    }
  }
}

export function inspectImage(
  bytes: Uint8Array,
  readExif?: ExifReader,
): ImageInfo | "invalidImage" | "unsupportedFormat" {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  if (pngSignature.every((byte, index) => bytes[index] === byte)) {
    if (
      bytes.length < 33 ||
      view.getUint32(8) !== 13 ||
      view.getUint32(12) !== 0x49484452
    ) {
      return "invalidImage";
    }

    // Check chunk bounds and the terminator before handing data to the decoder.
    let animated = false;
    for (let offset = 33; offset + 12 <= bytes.length;) {
      const length = view.getUint32(offset);
      if (length > bytes.length - offset - 12) break;
      const kind = view.getUint32(offset + 4);
      if (kind === 0x65584966)
        readExif?.(
          new DataView(view.buffer, view.byteOffset + offset + 8, length),
        );
      if (kind === 0x6163544c) animated = true; // acTL
      if (view.getUint32(offset + 4) === 0x49454e44 && length === 0) {
        return {
          mime: "image/png",
          animated,
          width: view.getUint32(16),
          height: view.getUint32(20),
        } as const;
      }
      offset += 12 + length;
    }
    return "invalidImage";
  }

  if (bytes[0] !== 0xff || bytes[1] !== 0xd8)
    return inspectAdditionalImage(view, readExif);

  let offset = 2;
  let swapsAxes: boolean | undefined;
  let dimensions: { width: number; height: number } | undefined;
  while (offset + 3 < bytes.length && bytes[offset] === 0xff) {
    while (bytes[offset] === 0xff) offset++;
    const marker = bytes[offset++];
    if (offset + 2 > bytes.length) break;
    const length = view.getUint16(offset);
    if (length < 2 || offset + length > bytes.length) break;

    if (
      marker === 0xe1 &&
      length >= 8 &&
      view.getUint32(offset + 2) === 0x45786966 &&
      view.getUint16(offset + 6) === 0
    )
      readExif?.(
        new DataView(view.buffer, view.byteOffset + offset + 2, length - 2),
      );
    if (marker === 0xe1 && swapsAxes === undefined) {
      swapsAxes = exifSwapsAxes(view, offset + 2, offset + length);
    }

    if ([0xc0, 0xc1, 0xc2].includes(marker)) {
      if (length < 8 || dimensions) break;
      dimensions = {
        width: view.getUint16(offset + 5),
        height: view.getUint16(offset + 3),
      };
    }

    if (marker === 0xda) {
      if (!dimensions) break;
      // Some decoders display incomplete JPEGs. Require an end-of-image marker.
      for (let end = bytes.length - 1; end > offset + length; end--) {
        if (bytes[end] === 0xd9 && bytes[end - 1] === 0xff) {
          return {
            mime: "image/jpeg",
            ...dimensions,
            swapsAxes: swapsAxes ?? false,
          } as const;
        }
      }
      break;
    }
    offset += length;
  }

  return "invalidImage";
}
