import { heicTo } from "heic-to/csp";

self.addEventListener("message", async ({ data }: MessageEvent<Blob>) => {
  try {
    const bitmap = await heicTo({ blob: data, type: "bitmap" });
    self.postMessage({ bitmap }, { transfer: [bitmap] });
  } catch {
    self.postMessage({ failed: true });
  }
});
