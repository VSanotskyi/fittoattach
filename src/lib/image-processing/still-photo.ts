import { inspectImage } from "./inspect";
export async function decodePhoto(
  file: File,
  readExif?: (block: DataView) => void,
) {
  if (file.size > 32 * 1024 * 1024) return "inputTooLarge";
  const info = inspectImage(new Uint8Array(await file.arrayBuffer()), readExif);
  if (typeof info === "string") return info;
  if (
    !["image/jpeg", "image/png", "image/webp"].includes(info.mime) ||
    info.animated
  )
    return "unsupportedFormat";
  if (!info.width || !info.height) return "invalidImage";
  if (Math.max(info.width, info.height) > 8192) return "sourceEdgeTooLarge";
  if (info.width * info.height > 16_000_000) return "pixels";
  // Decode before replacing the current photo and its downloadable result.
  try {
    return await createImageBitmap(file);
  } catch {
    return "invalidImage";
  }
}

export async function checkPhoto(
  file: File,
  readExif?: (block: DataView) => void,
) {
  const result = await decodePhoto(file, readExif);
  if (typeof result === "string") return result;
  result.close();
}
