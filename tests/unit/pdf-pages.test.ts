import { afterEach, expect, it, vi } from "vitest";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { unzipSync } from "fflate";
import { openPdf, pageFile, thumbnail } from "../../src/lib/pdf-pages";
import { pageArchive } from "../../src/lib/page-archive";

const loader = vi.hoisted(() => ({ destroy: vi.fn(), getDocument: vi.fn() }));
vi.mock("pdfjs-dist/legacy/build/pdf.mjs", () => ({
  version: "test",
  OPS: {
    save: 1,
    restore: 2,
    transform: 3,
    dependency: 4,
    paintImageXObject: 5,
  },
  Util: { transform: (_: number[], next: number[]) => next },
  GlobalWorkerOptions: {},
  getDocument: loader.getDocument,
}));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("passes local bytes and same-origin assets to PDF.js and disposes the task on abort", async () => {
  vi.stubGlobal("location", { origin: "https://example.org" });
  const controller = new AbortController();
  const pdf = { numPages: 2 };
  loader.getDocument.mockReturnValue({
    promise: Promise.resolve(pdf),
    destroy: loader.destroy,
  });
  const file = new File(["pages"], "private.pdf");
  expect(await openPdf(file, controller.signal)).toBe(pdf);
  const args = loader.getDocument.mock.calls[0][0];
  expect(args.data).toEqual(await file.arrayBuffer());
  expect(args).not.toHaveProperty("url");
  for (const key of ["cMapUrl", "standardFontDataUrl", "wasmUrl", "iccUrl"])
    expect(args[key]).toMatch(/^https:\/\/example\.org\/pdfjs\/test\//);
  controller.abort();
  expect(loader.destroy).toHaveBeenCalledOnce();
});

function setup(width = 400, height = 200) {
  const controller = new AbortController();
  const canvas = {
    width: 0,
    height: 0,
    toDataURL: vi.fn(() => "data:image/jpeg;base64,AA=="),
    toBlob: vi.fn((done: BlobCallback) => done(new Blob(["image"]))),
  };
  vi.stubGlobal("document", { createElement: () => canvas });
  const job = { cancel: vi.fn(), promise: Promise.resolve() };
  const page = {
    cleanup: vi.fn(),
    getViewport: ({ scale }: { scale: number }) => ({
      width: width * scale,
      height: height * scale,
    }),
    render: vi.fn(() => job),
  };
  const pdf = {
    getPage: vi.fn(async () => page),
  } as unknown as PDFDocumentProxy;
  return { pdf, page, job, canvas, controller, signal: controller.signal };
}

it("renders a local preview and full page on white and releases the canvas", async () => {
  const { pdf, page, signal, canvas } = setup();
  expect(await thumbnail(pdf, 7, signal)).toContain("data:image/jpeg");
  expect(canvas.toDataURL).toHaveBeenCalledWith("image/jpeg", 0.8);
  const file = await pageFile(pdf, 7, signal);
  expect(file.name).toBe("page-007.png");
  expect(file.type).toBe("image/png");
  expect(await file.text()).toBe("image");
  for (const [i, width] of [180, 2048].entries())
    expect(page.render).toHaveBeenNthCalledWith(
      i + 1,
      expect.objectContaining({
        background: "#fff",
        viewport: { width, height: width / 2 },
      }),
    );
  expect(page.cleanup).toHaveBeenCalledTimes(2);
  expect(canvas).toMatchObject({ width: 0, height: 0 });
});

it.each([0, -1, Infinity, NaN])(
  "rejects a PDF page with width %s before rendering",
  async (width) => {
    const { pdf, page, signal } = setup(width);
    await expect(thumbnail(pdf, 1, signal)).rejects.toThrow(
      "Invalid page size",
    );
    expect(page.render).not.toHaveBeenCalled();
    expect(page.cleanup).toHaveBeenCalledOnce();
  },
);

it("cancels an in-flight page render without encoding partial pixels", async () => {
  const { pdf, page, job, controller, signal, canvas } = setup();
  const started = Promise.withResolvers<void>();
  job.promise = new Promise<void>((_, reject) => {
    job.cancel.mockImplementation(() => reject(signal.reason));
  });
  page.render.mockImplementation(() => {
    started.resolve();
    return job;
  });
  const file = pageFile(pdf, 2, signal);
  await started.promise;
  controller.abort();
  await expect(file).rejects.toBe(signal.reason);
  expect(job.cancel).toHaveBeenCalledOnce();
  expect(canvas.toBlob).not.toHaveBeenCalled();
  expect(page.cleanup).toHaveBeenCalledOnce();
});

it("cleans up after PNG encoding fails", async () => {
  const { pdf, page, signal, canvas } = setup();
  canvas.toBlob.mockImplementation((done) => done(null));
  await expect(pageFile(pdf, 1, signal)).rejects.toThrow("PNG encoding failed");
  expect(page.cleanup).toHaveBeenCalledOnce();
  expect(canvas.width).toBe(0);
});

it("archives exactly the selected pages with their original bytes", async () => {
  const files = ["page-002.png", "page-020.jpg"].map((name, i) => ({
    name,
    blob: new Blob([new Uint8Array([0, i, 255])]),
  }));
  const zip = await pageArchive(files, new AbortController().signal);
  expect(zip.type).toBe("application/zip");
  const extracted = unzipSync(new Uint8Array(await zip.arrayBuffer()));
  expect(Object.keys(extracted)).toEqual(files.map((f) => f.name));
  for (const file of files)
    expect(extracted[file.name]).toEqual(
      new Uint8Array(await file.blob.arrayBuffer()),
    );
});

it("discards the ZIP when cancelled while reading the last page", async () => {
  const controller = new AbortController();
  const blob = new Blob(["image"]);
  vi.spyOn(blob, "arrayBuffer").mockImplementation(async () => {
    controller.abort();
    return new ArrayBuffer(0);
  });
  await expect(
    pageArchive([{ name: "page-001.png", blob }], controller.signal),
  ).rejects.toMatchObject({ name: "AbortError" });
});

it("destroys a failed PDF loading task immediately and preserves the original error", async () => {
  vi.stubGlobal("location", { origin: "https://example.org" });
  const controller = new AbortController();
  const destroy = vi.fn();
  const error = new DOMException("locked", "PasswordException");
  loader.getDocument.mockImplementationOnce(() => ({
    promise: Promise.reject(error),
    destroy,
  }));
  await expect(
    openPdf(new File(["%PDF-"], "locked.pdf"), controller.signal),
  ).rejects.toBe(error);
  expect(destroy).toHaveBeenCalledOnce();
  controller.abort();
  expect(destroy).toHaveBeenCalledOnce();
});

it.each([
  { imageWidth: 1024, extra: undefined, expected: 1024 },
  { imageWidth: 2048, expected: 2048 },
  { imageWidth: 2049, expected: 2048 },
  { imageWidth: 1024, extra: 5, expected: 2048 },
  { imageWidth: 1024, extra: 6, expected: 2048 },
])(
  "bounds single-image OCR at native resolution and keeps composite pages at full scale: %o",
  async ({ imageWidth, expected, extra }) => {
    const { pdf, page, signal } = setup(600, 300);
    const getOperatorList = vi.fn().mockResolvedValue({
      fnArray: [1, 3, 4, 5, 2, ...(extra ? [extra] : [])],
      argsArray: [
        null,
        [600, 0, 0, 300, 0, 0],
        ["img"],
        ["img", imageWidth, imageWidth / 2],
        null,
      ],
    });
    Object.assign(page, { getOperatorList });
    await pageFile(pdf, 1, signal, 0, "ocr");
    expect(page.render).toHaveBeenCalledWith(
      expect.objectContaining({
        viewport: { width: expected, height: expected / 2 },
      }),
    );
    expect(page.cleanup).toHaveBeenCalledOnce();
  },
);
