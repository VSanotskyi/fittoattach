export async function pageArchive(
  files: { name: string; blob: Blob }[],
  signal: AbortSignal,
) {
  const { Zip, ZipPassThrough } = await import("fflate");
  // JPEG, PNG and WebP are already compressed. Store one page at a time.
  const parts: Blob[] = [];
  const zip = new Zip((error, chunk) => {
    if (error) throw error;
    parts.push(new Blob([new Uint8Array(chunk)]));
  });
  try {
    for (const file of files) {
      signal.throwIfAborted();
      const page = new ZipPassThrough(file.name);
      zip.add(page);
      page.push(new Uint8Array(await file.blob.arrayBuffer()), true);
    }
    zip.end();
    return new Blob(parts, { type: "application/zip" });
  } finally {
    zip.terminate();
  }
}
