import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { checkSource, recognize } from "@/lib/ocr";
import { withRecognizer } from "@/lib/ocr/engine";
import { checkPhoto } from "@/lib/image-processing/still-photo";
import { openPdf, pageFile, pageLimit, pdfByteLimit } from "@/lib/pdf-pages";

vi.mock("@/lib/image-processing/still-photo", () => ({ checkPhoto: vi.fn() }));
vi.mock("@/lib/pdf-pages", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/pdf-pages")>()),
  openPdf: vi.fn(),
  pageFile: vi.fn(),
}));

const pdfFile = new File(["%PDF-1.7"], "synthetic.pdf");
const photo = new File(["png"], "synthetic.png");
const destroy = vi.fn();
const terminate = vi.fn();
const origin = "https://release.example.org";

function mockPdf(numPages: number) {
  vi.mocked(openPdf).mockResolvedValue({
    numPages,
    loadingTask: { destroy },
  } as unknown as Awaited<ReturnType<typeof openPdf>>);
}

type Job = { jobId: number; action: string; payload: { image?: Uint8Array } };
const send = vi.fn();
class WorkerMock {
  onmessage!: (event: {
    data: { jobId: number; status: string; data: object };
  }) => void;
  onerror!: () => void;
  terminate = terminate;
  constructor(path: string) {
    expect(path).toBe(origin + "/ocr/worker.min.js");
  }
  postMessage(job: Job, transfer: ArrayBuffer[]) {
    send(job, transfer);
    const { jobId, action, payload } = job;
    this.onmessage({ data: { jobId: jobId - 1, status: "reject", data: {} } });
    this.onmessage({ data: { jobId, status: "progress", data: {} } });
    if (action === failure) return this.onerror();
    if (action === stall) return;
    const text = payload.image
      ? new TextDecoder().decode(payload.image)
      : undefined;
    this.onmessage({
      data: {
        jobId,
        status: reject === action ? "reject" : "resolve",
        data: { text },
      },
    });
  }
}
let stall: string, failure: string, reject: string;

beforeEach(() => {
  stall = failure = reject = "";
  vi.stubGlobal("location", { origin });
  vi.stubGlobal("Worker", WorkerMock);
});
afterEach(() => {
  vi.resetAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it("checks file signatures and accepts exactly 32 MiB and 20 pages before starting OCR", async () => {
  const { signal } = new AbortController();
  mockPdf(pageLimit);
  const file = new File(
    ["%PDF-", new Uint8Array(pdfByteLimit - 5)],
    "scan.bin",
  );
  await expect(checkSource(file, signal)).resolves.toEqual({
    kind: "pdf",
    count: 20,
    file,
  });
  expect(destroy).toHaveBeenCalledOnce();
  await expect(
    checkSource(new File([file, "!"], "large.pdf"), signal),
  ).resolves.toBe("large");
  expect(openPdf).toHaveBeenCalledOnce();
  mockPdf(pageLimit + 1);
  await expect(checkSource(pdfFile, signal)).resolves.toBe("pages");
  expect(destroy).toHaveBeenCalledTimes(2);
  await expect(checkSource(photo, signal)).resolves.toEqual({
    file: photo,
    kind: "photo",
    count: 1,
  });
  vi.mocked(checkPhoto).mockResolvedValueOnce("unsupportedFormat");
  await expect(checkSource(photo, signal)).resolves.toBe("invalid");
  expect(send).not.toHaveBeenCalled();
});

it("distinguishes unreadable and password-protected PDF files", async () => {
  const { signal } = new AbortController();
  vi.mocked(openPdf)
    .mockRejectedValueOnce(new Error())
    .mockRejectedValueOnce(new DOMException("locked", "PasswordException"));
  await expect(checkSource(pdfFile, signal)).resolves.toBe("invalid");
  await expect(checkSource(pdfFile, signal)).resolves.toBe("locked");
});

it("uses a single local worker and transfers one page at a time in document order", async () => {
  mockPdf(2);
  const progress = vi.fn();
  const { signal } = new AbortController();
  vi.mocked(pageFile).mockImplementation(async (_, number) => {
    expect(
      send.mock.calls.filter(([job]) => job.action === "recognize"),
    ).toHaveLength(number - 1);
    return new File(["  page " + number + "  "], "scan.png");
  });
  const text = await recognize(
    { kind: "pdf", file: pdfFile, count: 2 },
    "uk",
    signal,
    progress,
  );
  expect(text).toBe("page 1\n\npage 2");
  expect(progress.mock.calls).toEqual([[1], [2]]);
  expect(send.mock.calls.map(([job]) => job.action)).toEqual([
    "load",
    "loadLanguage",
    "initialize",
    "recognize",
    "recognize",
  ]);
  expect(send.mock.calls[1][0].payload).toMatchObject({
    langs: "ukr",
    options: { langPath: origin + "/ocr/", cacheMethod: "none" },
  });
  for (const [job, transfer] of send.mock.calls.slice(3))
    expect(transfer[0]).toBe(job.payload.image.buffer);
  expect(terminate).toHaveBeenCalledOnce();
  expect(destroy).toHaveBeenCalledOnce();
});

it("closes the bitmap and releases a bounded canvas even if encoding fails", async () => {
  const close = vi.fn();
  const ctx = { fillStyle: "", fillRect: vi.fn(), drawImage: vi.fn() };
  const bitmap = { width: 4096, height: 2048, close };
  vi.stubGlobal("createImageBitmap", async () => bitmap);
  const canvas = {
    width: 0,
    height: 0,
    getContext: () => ctx,
    toBlob: vi.fn(),
  };
  vi.stubGlobal("document", { createElement: () => canvas });
  const source = { kind: "photo", file: photo, count: 1 } as const;
  const { signal } = new AbortController();
  canvas.toBlob
    .mockImplementationOnce((done) => done(new Blob(["printed"])))
    .mockImplementationOnce((done) => done(null));
  expect(await recognize(source, "fr", signal, vi.fn())).toBe("printed");
  expect(ctx.fillStyle).toBe("white");
  expect(ctx.drawImage).toHaveBeenCalledWith(bitmap, 0, 0, 2048, 1024);
  await expect(recognize(source, "fr", signal, vi.fn())).rejects.toThrow(
    "PNG encoding failed",
  );
  expect(close).toHaveBeenCalledTimes(2);
  expect(terminate).toHaveBeenCalledTimes(2);
  expect(canvas).toMatchObject({ width: 0, height: 0 });
});

it("stops a pending download on abort and does not spawn workers for cancelled jobs", async () => {
  const controller = new AbortController();
  stall = "load";
  const run = vi.fn();
  const job = withRecognizer("en", controller.signal, run);
  controller.abort();
  await expect(job).rejects.toMatchObject({ name: "AbortError" });
  await expect(
    withRecognizer("en", controller.signal, run),
  ).rejects.toMatchObject({ name: "AbortError" });
  expect(run).not.toHaveBeenCalled();
  expect(terminate).toHaveBeenCalledOnce();
});

it("times out a stalled worker, handles a script error and permits a retry", async () => {
  vi.useFakeTimers();
  stall = "loadLanguage";
  const { signal } = new AbortController();
  const timedOut = expect(
    withRecognizer("en", signal, vi.fn()),
  ).rejects.toThrow("OCR failed");
  await vi.advanceTimersByTimeAsync(120000);
  await timedOut;
  stall = "";
  failure = "load";
  await expect(withRecognizer("en", signal, vi.fn())).rejects.toThrow(
    "OCR failed",
  );
  failure = "";
  expect(await withRecognizer("en", signal, async (read) => read(photo))).toBe(
    "png",
  );
  expect(vi.getTimerCount()).toBe(0);
  expect(terminate).toHaveBeenCalledTimes(3);
});

it("discards partial results and releases the PDF on worker rejection", async () => {
  reject = "recognize";
  mockPdf(2);
  vi.mocked(pageFile).mockResolvedValue(photo);
  await expect(
    recognize(
      { kind: "pdf", count: 2, file: pdfFile },
      "en",
      new AbortController().signal,
      vi.fn(),
    ),
  ).rejects.toThrow("OCR failed");
  expect(pageFile).toHaveBeenCalledOnce();
  expect(destroy).toHaveBeenCalledOnce();
  expect(terminate).toHaveBeenCalledOnce();
});
