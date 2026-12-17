import languages from "./languages.json";

export type OcrLanguage = keyof typeof languages;
type Action = "load" | "loadLanguage" | "initialize" | "recognize";
type Reply = {
  jobId: number;
  status: "progress" | "resolve" | "reject";
  data: { text?: string };
};

// Tesseract.js 7 hands out a worker only after initialization. Own the
// worker from the first request so even a stalled model download can stop.
export async function withRecognizer<T>(
  language: OcrLanguage,
  signal: AbortSignal,
  run: (read: (image: Blob) => Promise<string>) => Promise<T>,
) {
  signal.throwIfAborted();
  const path = new URL("/ocr/", location.origin).href;
  const worker = new Worker(path + "worker.min.js");
  let jobId = 0;
  async function request(
    action: Action,
    payload: object,
    transfer: Transferable[] = [],
  ) {
    signal.throwIfAborted();
    const id = ++jobId;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let cancel: () => void = () => {};
    try {
      return await new Promise<Reply["data"]>((resolve, reject) => {
        const fail = () => reject(new Error("OCR failed"));
        cancel = () => reject(signal.reason);
        timer = setTimeout(fail, 120_000);
        signal.addEventListener("abort", cancel, { once: true });
        worker.onerror = worker.onmessageerror = fail;
        worker.onmessage = ({ data }: MessageEvent<Reply>) => {
          if (data.jobId !== id || data.status === "progress") return;
          if (data.status === "resolve") resolve(data.data);
          else fail();
        };
        worker.postMessage(
          { workerId: "ocr", jobId: id, action, payload },
          transfer,
        );
      });
    } finally {
      clearTimeout(timer);
      signal.removeEventListener("abort", cancel);
      worker.onerror = worker.onmessageerror = worker.onmessage = null;
    }
  }

  try {
    const langs = languages[language].code;
    await request("load", { options: { corePath: path, lstmOnly: true } });
    await request("loadLanguage", {
      langs,
      options: {
        langPath: path,
        cacheMethod: "none",
        gzip: true,
        lstmOnly: true,
      },
    });
    await request("initialize", { langs, oem: 1, config: {} });
    return await run(async (image) => {
      const bytes = await image.arrayBuffer();
      const result = await request(
        "recognize",
        {
          image: new Uint8Array(bytes),
          options: {},
          output: { text: true },
        },
        [bytes],
      );
      return (result.text ?? "").trim();
    });
  } finally {
    worker.terminate();
  }
}
