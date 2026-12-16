import { PDFDocument } from "pdf-lib";
import { afterEach, expect, it, vi } from "vitest";
import { compressPdf } from "../../src/lib/compress-pdf";
import { openPdf, pageLimit, pdfByteLimit } from "../../src/lib/pdf-pages";

vi.mock("../../src/lib/pdf-pages", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../src/lib/pdf-pages")>()),
  openPdf: vi.fn(),
}));
afterEach(() => vi.resetAllMocks());

function reader(text: string, numPages = 1) {
  const cleanup = vi.fn();
  const destroy = vi.fn();
  vi.mocked(openPdf).mockResolvedValueOnce({
    numPages,
    getPage: async () => ({
      cleanup,
      getTextContent: async () => ({ items: [{ str: text }] }),
    }),
    loadingTask: { destroy },
  } as unknown as Awaited<ReturnType<typeof openPdf>>);
  return { cleanup, destroy };
}

it.each([
  ["same", "same"],
  ["old", "changed"],
])(
  "checks extracted text before offering a rewritten PDF (%s → %s)",
  async (before, after) => {
    const doc = await PDFDocument.create();
    doc.addPage();
    const file = new File(
      [(await doc.save({ useObjectStreams: false })).slice()],
      "test.pdf",
    );
    const original = reader(before);
    const rewritten = reader(after);
    const result = await compressPdf(
      file,
      "lossless",
      new AbortController().signal,
    );
    if (before === after)
      expect(result).toMatchObject({
        count: 1,
        file: { type: "application/pdf" },
      });
    else expect(result).toBe("invalid");
    for (const resource of [original, rewritten]) {
      expect(resource.destroy).toHaveBeenCalledOnce();
      expect(resource.cleanup).toHaveBeenCalledOnce();
    }
  },
);

it("stops before reading oversized documents and releases over-limit readers", async () => {
  const file = new File([], "test.pdf");
  const signal = new AbortController().signal;
  const size = vi.spyOn(file, "size", "get").mockReturnValue(pdfByteLimit + 1);
  expect(await compressPdf(file, "strong", signal)).toBe("large");
  expect(openPdf).not.toHaveBeenCalled();
  size.mockRestore();
  const readerTooLong = reader("", pageLimit + 1);
  expect(await compressPdf(file, "strong", signal)).toBe("pages");
  expect(readerTooLong.destroy).toHaveBeenCalledOnce();
});

it.each(["PasswordException", "EncryptedPDFError"])(
  "reports %s as a locked document",
  async (name) => {
    vi.mocked(openPdf).mockRejectedValueOnce(
      Object.assign(new Error(), { name }),
    );
    expect(
      await compressPdf(
        new File([], "private.pdf"),
        "balanced",
        new AbortController().signal,
      ),
    ).toBe("locked");
  },
);
