import languages from "./languages.json";

export type OcrLanguage = keyof typeof languages;
type Action =
  "load" | "loadLanguage" | "initialize" | "recognize" | "setParameters";
type Reply = {
  jobId: number;
  status: "progress" | "resolve" | "reject";
  data: { text?: string };
};

export function recognitionPack(language: OcrLanguage) {
  if (language !== "uk") return languages[language];
  return {
    code: languages.uk.code + "+" + languages.en.code,
    bytes: languages.uk.bytes + languages.en.bytes,
  };
}

type Reader = (image: Blob) => Promise<string>;

// Start once, on the first image. Text-only PDFs never need the OCR runtime.
export async function withRecognizer<T>(
  language: OcrLanguage,
  signal: AbortSignal,
  run: (read: Reader) => Promise<T>,
) {
  signal.throwIfAborted();
  let worker: Worker | undefined;
  let ready: Promise<Reader> | undefined;
  try {
    return await run(async (image) => {
      signal.throwIfAborted();
      if (!ready) {
        const path = new URL("/ocr/", location.origin).href;
        worker = new Worker(path + "worker.min.js");
        ready = initialize(worker, path, language, signal);
      }
      const read = await ready;
      return read(image);
    });
  } finally {
    worker?.terminate();
  }
}

// Own the worker before Tesseract.js finishes loading so cancellation can
// interrupt a stalled language download.
async function initialize(
  worker: Worker,
  path: string,
  language: OcrLanguage,
  signal: AbortSignal,
): Promise<Reader> {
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

  const langs = recognitionPack(language).code;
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
  // PSM 3 uses automatic page segmentation for mixed layouts.
  await request("setParameters", { params: { tessedit_pageseg_mode: "3" } });
  return async (image) => {
    signal.throwIfAborted();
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
  };
}
