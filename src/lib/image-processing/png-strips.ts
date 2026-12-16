import { Zlib } from "fflate";

// PNG CRC-32 covers the chunk type and payload, excluding the length.
const crcTable = Uint32Array.from({ length: 256 }, (_, value) => {
  for (let i = 0; i < 8; i++)
    value = (value >>> 1) ^ (value & 1 ? 0xedb88320 : 0);
  return value;
});

function chunk(type: "IHDR" | "IDAT" | "IEND", data: Uint8Array) {
  const bytes = new Uint8Array(data.length + 12);
  const view = new DataView(bytes.buffer);
  view.setUint32(0, data.length);
  bytes.set(new TextEncoder().encode(type), 4);
  bytes.set(data, 8);
  let crc = 0xffffffff;
  for (let i = 4; i < bytes.length - 4; i++)
    crc = (crc >>> 8) ^ crcTable[(crc ^ bytes[i]) & 255];
  view.setUint32(bytes.length - 4, ~crc);
  return new Blob([bytes]);
}

// Only read the edited surface. Never re-open the original file or copy
// metadata from an unverified encoder result.
export async function encodeStrips(
  canvas: HTMLCanvasElement,
  signal: AbortSignal,
) {
  const { width, height } = canvas;
  const ctx = canvas.getContext("2d");
  if (!ctx || !width || !height || ctx.isContextLost?.())
    throw Error("Canvas unavailable");
  const header = new Uint8Array(13);
  const view = new DataView(header.buffer);
  view.setUint32(0, width);
  view.setUint32(4, height);
  header.set([8, 6], 8); // RGBA8, default compression/filter, no interlace
  const parts: BlobPart[] = [
    new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", header),
  ];
  const stream = new Zlib({ level: 1 }, (data) =>
    parts.push(chunk("IDAT", data)),
  );
  const stride = width * 4;
  // Bound each pixel read to 1 MiB and yield between strips for cancellation.
  const rows = Math.min(height, Math.max(1, Math.floor(1_048_576 / stride)));
  const lines = new Uint8Array((stride + 1) * rows);
  for (let y = 0; y < height; y += rows) {
    signal.throwIfAborted();
    const count = Math.min(rows, height - y);
    const pixels = ctx.getImageData(0, y, width, count).data;
    if (ctx.isContextLost?.()) throw Error("Canvas unavailable");
    // Filter byte 0 before each unfiltered scanline.
    for (let i = 0; i < count; i++)
      lines.set(
        pixels.subarray(i * stride, (i + 1) * stride),
        i * (stride + 1) + 1,
      );
    const last = y + count === height;
    stream.push(lines.subarray(0, count * (stride + 1)), last);
    if (!last) await new Promise((resolve) => setTimeout(resolve, 0));
  }
  parts.push(chunk("IEND", new Uint8Array()));
  return new Blob(parts, { type: "image/png" });
}
