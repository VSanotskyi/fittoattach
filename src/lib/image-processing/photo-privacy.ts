// GPSInfo is an IFD0 pointer. Never read or expose coordinate values.
export function hasGpsTag(block: DataView) {
  const base =
    block.byteLength >= 6 && block.getUint32(0) === 0x45786966 ? 6 : 0;
  if (block.byteLength < base + 8) return false;
  const order = block.getUint16(base);
  const little = order === 0x4949;
  if ((!little && order !== 0x4d4d) || block.getUint16(base + 2, little) !== 42)
    return false;
  const directory = base + block.getUint32(base + 4, little);
  if (directory < base + 8 || directory + 2 > block.byteLength) return false;
  const count = block.getUint16(directory, little);
  if (directory + 2 + count * 12 > block.byteLength) return false;
  for (let i = 0; i < count; i++)
    if (block.getUint16(directory + 2 + i * 12, little) === 0x8825) return true;
  return false;
}

// Accept only image data and standard rendering chunks from the browser encoder.
export function verifiedPng(bytes: Uint8Array, width: number, height: number) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (
    bytes.length < 45 ||
    view.getUint32(0) !== 0x89504e47 ||
    view.getUint32(4) !== 0x0d0a1a0a ||
    view.getUint32(8) !== 13 ||
    view.getUint32(12) !== 0x49484452 ||
    view.getUint32(16) !== width ||
    view.getUint32(20) !== height
  )
    return false;
  let pixels = false;
  for (let p = 33; p + 12 <= bytes.length;) {
    const size = view.getUint32(p);
    const kind = String.fromCharCode(...bytes.subarray(p + 4, p + 8));
    p += 12 + size;
    if (kind === "IEND") return pixels && size === 0 && p === bytes.length;
    if (kind === "IDAT") pixels ||= size > 0;
    else if (
      ![
        "pHYs",
        "sRGB",
        "gAMA",
        "cHRM",
        "iCCP",
        "PLTE",
        "tRNS",
        "sBIT",
      ].includes(kind)
    )
      return false;
  }
  return false;
}

export async function cleanPhoto(file: File, signal: AbortSignal) {
  const bitmap = await createImageBitmap(file, {
    imageOrientation: "from-image",
  });
  const canvas = document.createElement("canvas");
  try {
    signal.throwIfAborted();
    const { width, height } = bitmap;
    if (width * height > 16_000_000) return "pixels";
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return "failed";
    ctx.drawImage(bitmap, 0, 0);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/png"),
    );
    signal.throwIfAborted();
    if (
      blob?.type !== "image/png" ||
      !verifiedPng(new Uint8Array(await blob.arrayBuffer()), width, height)
    )
      return "failed";
    return blob;
  } finally {
    bitmap.close();
    canvas.width = canvas.height = 0;
  }
}
