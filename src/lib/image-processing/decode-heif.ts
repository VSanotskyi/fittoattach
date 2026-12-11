export function decodeHeifLocally(file: Blob, signal?: AbortSignal) {
  signal?.throwIfAborted();
  // Webpack emits this worker and the decoder as separate assets. No photo data is uploaded.
  const worker = new Worker(new URL("./heic.worker.ts", import.meta.url), {
    type: "module",
  });
  return new Promise<ImageBitmap>((resolve, reject) => {
    function dispose() {
      clearTimeout(timeout);
      signal?.removeEventListener("abort", cancel);
      worker.terminate();
    }
    function cancel() {
      dispose();
      reject(signal?.reason ?? new Error("HEIC conversion cancelled"));
    }
    const timeout = setTimeout(() => {
      dispose();
      reject(new Error("HEIC decoding timed out"));
    }, 30_000);
    signal?.addEventListener("abort", cancel, { once: true });
    worker.onerror = () => {
      dispose();
      reject(new Error("HEIC decoder unavailable"));
    };
    worker.onmessage = ({ data }: MessageEvent<{ bitmap?: ImageBitmap }>) => {
      dispose();
      if (data.bitmap) resolve(data.bitmap);
      else reject(new Error("HEIC decoding failed"));
    };
    try {
      worker.postMessage(file);
    } catch (cause) {
      dispose();
      reject(cause);
    }
  });
}
