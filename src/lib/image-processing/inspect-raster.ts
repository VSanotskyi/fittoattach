export type ImageMime =
  | "image/jpeg"
  | "image/png"
  | "image/webp"
  | "image/gif"
  | "image/bmp"
  | "image/avif"
  | "image/heic"
  | "image/heif";

export type ImageInfo = {
  mime: ImageMime;
  width: number;
  height: number;
  swapsAxes?: boolean;
  animated?: boolean;
};

type Inspection = ImageInfo | "invalidImage" | "unsupportedFormat";

export const imageFormats: Record<ImageMime, string> = {
  "image/jpeg": "JPEG",
  "image/png": "PNG",
  "image/webp": "WebP",
  "image/gif": "GIF",
  "image/bmp": "BMP",
  "image/avif": "AVIF",
  "image/heic": "HEIC",
  "image/heif": "HEIF",
};

function fourcc(view: DataView, at: number) {
  return String.fromCharCode(
    view.getUint8(at),
    view.getUint8(at + 1),
    view.getUint8(at + 2),
    view.getUint8(at + 3),
  );
}

export type ExifReader = (block: DataView) => void;
function inspectWebp(view: DataView, readExif?: ExifReader): Inspection {
  const end = view.getUint32(4, true) + 8;
  if (end > view.byteLength || end < 12) return "invalidImage";
  let width = 0,
    height = 0,
    animated = false,
    hasFrame = false;
  const u24 = (p: number) =>
    view.getUint16(p, true) + (view.getUint8(p + 2) << 16);
  for (let offset = 12; offset < end;) {
    if (offset + 8 > end) return "invalidImage";
    const kind = fourcc(view, offset);
    const len = view.getUint32(offset + 4, true);
    const p = offset + 8;
    offset = p + len + (len & 1);
    if (offset > end) return "invalidImage";
    if (kind === "EXIF")
      readExif?.(new DataView(view.buffer, view.byteOffset + p, len));
    if (kind === "VP8X" && len >= 10) {
      width = Math.max(width, 1 + u24(p + 4));
      height = Math.max(height, 1 + u24(p + 7));
      animated ||= !!(view.getUint8(p) & 2);
    } else if (
      kind === "VP8 " &&
      len >= 10 &&
      view.getUint8(p + 3) === 0x9d &&
      view.getUint16(p + 4) === 0x012a
    ) {
      width = Math.max(width, view.getUint16(p + 6, true) & 0x3fff);
      height = Math.max(height, view.getUint16(p + 8, true) & 0x3fff);
      hasFrame = true;
    } else if (kind === "VP8L" && len >= 5 && view.getUint8(p) === 0x2f) {
      const packed = view.getUint32(p + 1, true);
      width = Math.max(width, 1 + (packed & 0x3fff));
      height = Math.max(height, 1 + ((packed >>> 14) & 0x3fff));
      hasFrame = true;
    } else if (kind === "ANMF" && len >= 16) {
      animated = true;
      width = Math.max(width, 2 * u24(p) + 1 + u24(p + 6));
      height = Math.max(height, 2 * u24(p + 3) + 1 + u24(p + 9));
      hasFrame = true;
    }
  }
  return width && height && hasFrame
    ? { mime: "image/webp", width, height, animated }
    : "invalidImage";
}

function inspectGif(view: DataView): Inspection {
  const end = view.byteLength;
  if (end < 13 || !["7", "9"].includes(String.fromCharCode(view.getUint8(4))))
    return "invalidImage";
  let width = view.getUint16(6, true);
  let height = view.getUint16(8, true);
  let offset = 13;
  let frames = 0;
  const palette = (packed: number) =>
    packed & 0x80 ? 3 * (2 << (packed & 7)) : 0;
  offset += palette(view.getUint8(10));
  while (offset < end) {
    switch (view.getUint8(offset++)) {
      case 0x3b:
        return frames && width && height
          ? { mime: "image/gif", width, height, animated: frames > 1 }
          : "invalidImage";
      case 0x21:
        if (offset >= end) return "invalidImage";
        offset++; // Extension label.
        break;
      case 0x2c:
        if (offset + 9 >= end) return "invalidImage";
        width = Math.max(
          width,
          view.getUint16(offset, true) + view.getUint16(offset + 4, true),
        );
        height = Math.max(
          height,
          view.getUint16(offset + 2, true) + view.getUint16(offset + 6, true),
        );
        frames++;
        offset += 9 + palette(view.getUint8(offset + 8)) + 1; // LZW minimum code size.
        break;
      default:
        return "invalidImage";
    }
    while (offset < end) {
      const n = view.getUint8(offset++);
      if (!n) break;
      offset += n;
    }
  }
  return "invalidImage";
}

function inspectBmp(view: DataView): Inspection {
  if (view.byteLength < 26) return "invalidImage";
  const dibSize = view.getUint32(14, true);
  const pixelOffset = view.getUint32(10, true);
  if (14 + dibSize > pixelOffset || pixelOffset >= view.byteLength)
    return "invalidImage";
  if (dibSize === 12) {
    return {
      mime: "image/bmp",
      width: view.getUint16(18, true),
      height: view.getUint16(20, true),
    };
  }
  if (dibSize < 40) return "invalidImage";
  return {
    mime: "image/bmp",
    width: view.getInt32(18, true),
    height: Math.abs(view.getInt32(22, true)),
  };
}

function boxes(view: DataView, start: number, end: number) {
  const result: { name: string; data: number; end: number }[] = [];
  for (let at = start; at < end;) {
    if (at + 8 > end) return;
    let size = view.getUint32(at);
    const name = fourcc(view, at + 4);
    let header = 8;
    if (size === 0) size = end - at;
    else if (size === 1) {
      if (at + 16 > end || view.getUint32(at + 8) !== 0) return;
      header = 16;
      size = view.getUint32(at + 12);
    }
    if (size < header || size > end - at || result.length >= 8192) return;
    result.push({ name, data: at + header, end: at + size });
    at += size;
  }
  return result;
}

function inspectIsoImage(view: DataView): Inspection {
  const root = boxes(view, 0, view.byteLength);
  const type = root?.[0];
  if (!type || type.end - type.data < 8) return "invalidImage";
  if (type.end - type.data > 4096) return "invalidImage";
  const brands = [fourcc(view, type.data)];
  for (let offset = type.data + 8; offset + 4 <= type.end; offset += 4) {
    brands.push(fourcc(view, offset));
  }
  const avif = brands.some((brand) => brand === "avif" || brand === "avis");
  const heic = brands.some((brand) =>
    ["heic", "heix", "hevc", "hevx", "heim", "heis"].includes(brand),
  );
  const heif = brands.includes("mif1") || brands.includes("msf1");
  if (!avif && !heic && !heif) return "unsupportedFormat";

  // Bound all declared item dimensions, including thumbnails and grid tiles.
  let width = 0,
    height = 0;
  const meta = root?.filter((box) => box.name === "meta") ?? [];
  for (const item of meta) {
    if (item.data + 4 > item.end) return "invalidImage";
    const children = boxes(view, item.data + 4, item.end);
    if (!children) return "invalidImage";
    for (const property of children.filter((box) => box.name === "iprp")) {
      const properties = boxes(view, property.data, property.end);
      if (!properties) return "invalidImage";
      for (const container of properties.filter((box) => box.name === "ipco")) {
        const entries = boxes(view, container.data, container.end);
        if (!entries) return "invalidImage";
        for (const box of entries.filter((value) => value.name === "ispe")) {
          if (box.data + 12 > box.end) return "invalidImage";
          width = Math.max(width, view.getUint32(box.data + 4));
          height = Math.max(height, view.getUint32(box.data + 8));
        }
      }
    }
  }

  if (!width || !height) return "invalidImage";
  return {
    mime: avif ? "image/avif" : heic ? "image/heic" : "image/heif",
    width,
    height,
    animated: brands.some((brand) =>
      ["avis", "hevc", "hevx", "msf1"].includes(brand),
    ),
  };
}

export function inspectAdditionalImage(
  view: DataView,
  readExif?: ExifReader,
): Inspection {
  if (
    view.byteLength >= 12 &&
    fourcc(view, 0) === "RIFF" &&
    fourcc(view, 8) === "WEBP"
  )
    return inspectWebp(view, readExif);
  if (
    view.byteLength >= 6 &&
    fourcc(view, 0) === "GIF8" &&
    view.getUint8(5) === 0x61
  )
    return inspectGif(view);
  if (view.byteLength >= 2 && view.getUint16(0) === 0x424d)
    return inspectBmp(view);
  if (view.byteLength >= 12 && fourcc(view, 4) === "ftyp")
    return inspectIsoImage(view);
  return "unsupportedFormat";
}
