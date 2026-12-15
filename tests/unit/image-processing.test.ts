import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  MAX_OUTPUT_BYTES,
  outputExtensions,
  prepareImage,
} from "../../src/lib/image-processing";

function jpeg(size: number, width = 3200, height = 2400) {
  const bytes = new Uint8Array(size);
  bytes.set([
    0xff,
    0xd8,
    0xff,
    0xc0,
    0,
    8,
    8,
    height >> 8,
    height & 255,
    width >> 8,
    width & 255,
    1,
    0xff,
    0xda,
    0,
    2,
  ]);
  bytes.set([0xff, 0xd9], size - 2);
  return new File([bytes], "test.jpg", { type: "image/jpeg" });
}

const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jR1sAAAAASUVORK5CYII=",
  "base64",
);

function mockBrowser(sizes: number[], type = "image/jpeg", encoded?: Blob) {
  const bitmap = { width: 2400, height: 3200, close: vi.fn() };
  const decode = vi.fn().mockResolvedValue(bitmap);
  const drawImage = vi.fn();
  const context = { drawImage, fillRect: vi.fn() };
  const canvas = {
    width: 0,
    height: 0,
    getContext: () => ({ ...context, canvas }),
    toBlob: vi.fn((callback: BlobCallback) => {
      const result = encoded ?? jpeg(sizes.shift() ?? MAX_OUTPUT_BYTES + 1);
      callback(result.slice(0, result.size, type));
    }),
  };
  vi.stubGlobal("createImageBitmap", decode);
  vi.stubGlobal("document", { createElement: () => canvas });
  return { bitmap, decode, drawImage, canvas };
}

afterEach(() => vi.unstubAllGlobals());

describe("prepareImage", () => {
  it("decodes a compliant JPEG and returns the original at the inclusive boundary", async () => {
    const original = jpeg(MAX_OUTPUT_BYTES);
    const { decode, bitmap, drawImage } = mockBrowser([]);
    expect(await prepareImage(original)).toEqual({
      status: "ready",
      blob: original,
      unchanged: true,
    });
    expect(decode).toHaveBeenCalledWith(original, {
      imageOrientation: "from-image",
    });
    expect(drawImage).not.toHaveBeenCalled();
    expect(bitmap.close).toHaveBeenCalledOnce();
  });

  it.each([
    100_000, 500_000, 1_000_000, 1_500_000, 2_000_000, 5_000_000, 10_000_000,
  ])(
    "keeps an original of exactly %i bytes and re-encodes one byte above it",
    async (limit) => {
      const original = jpeg(limit);
      const { canvas } = mockBrowser([limit + 1, limit]);
      const options = { maxOutputBytes: limit };

      const unchanged = await prepareImage(original, options);
      expect(unchanged).toMatchObject({ status: "ready", unchanged: true });
      expect(unchanged.status === "ready" && unchanged.blob).toBe(original);
      expect(canvas.toBlob).not.toHaveBeenCalled();

      expect(await prepareImage(jpeg(limit + 1), options)).toMatchObject({
        status: "ready",
        unchanged: false,
        blob: { size: limit, type: "image/jpeg" },
      });
      expect(canvas.toBlob).toHaveBeenCalledTimes(2);
    },
  );

  it("validates each output independently at the same byte limit", async () => {
    const limit = 500_000;
    const { bitmap, canvas } = mockBrowser([limit, limit - 1]);
    const sources = [jpeg(limit + 1, 64, 48), jpeg(limit + 2, 48, 64)];
    const sizes: number[] = [];
    for (const source of sources) {
      const result = await prepareImage(source, { maxOutputBytes: limit });
      expect(result).toMatchObject({ status: "ready", unchanged: false });
      if (result.status !== "ready")
        throw new Error("Expected a converted photo");
      sizes.push(result.blob.size);
      expect(result.blob.type).toBe("image/jpeg");
    }
    expect(sizes).toEqual([limit, limit - 1]);
    expect(bitmap.close).toHaveBeenCalledTimes(2);
    expect(canvas).toMatchObject({ width: 0, height: 0 });
  });

  it("converts an in-budget file when the selected format differs", async () => {
    const encoded = new Blob([png], { type: "image/png" });
    const { canvas } = mockBrowser([], "image/png", encoded);
    const original = jpeg(100);
    expect(
      await prepareImage(original, {
        maxOutputBytes: 500_000,
        output: "image/png",
      }),
    ).toMatchObject({
      status: "ready",
      unchanged: false,
      blob: { type: "image/png", size: encoded.size },
    });
    expect(canvas.toBlob).toHaveBeenCalledOnce();
  });

  it("rejects every encoded Blob a byte above the selected limit", async () => {
    const limit = 500_000;
    const encoded = jpeg(limit + 1);
    const { canvas } = mockBrowser([], "image/jpeg", encoded);
    expect(
      await prepareImage(jpeg(limit + 1), {
        maxOutputBytes: limit,
      }),
    ).toEqual({ status: "error", code: "limitUnreachable" });
    expect(canvas.toBlob.mock.calls.length).toBeGreaterThan(1);
  });

  it("lowers quality then scales the oriented dimensions", async () => {
    const oversized = MAX_OUTPUT_BYTES + 1;
    const { bitmap, drawImage, canvas } = mockBrowser([
      oversized,
      oversized,
      oversized,
      oversized,
      MAX_OUTPUT_BYTES,
    ]);
    const result = await prepareImage(jpeg(oversized));
    expect(result).toMatchObject({
      status: "ready",
      blob: { type: "image/jpeg", size: MAX_OUTPUT_BYTES },
      unchanged: false,
    });
    expect(drawImage.mock.calls).toEqual([
      [bitmap, 0, 0, 2400, 3200],
      [bitmap, 0, 0, 1800, 2400],
    ]);
    expect(canvas.width).toBe(0);
    expect(canvas.height).toBe(0);
  });

  it("bounds the attempts when the encoder cannot reach the limit", async () => {
    const { canvas } = mockBrowser([]);
    expect(await prepareImage(jpeg(MAX_OUTPUT_BYTES + 1))).toEqual({
      status: "error",
      code: "limitUnreachable",
    });
    expect(canvas.toBlob).toHaveBeenCalledTimes(20);
  });

  it("rejects a mismatched encoder MIME", async () => {
    mockBrowser([100], "image/png");
    expect(await prepareImage(jpeg(MAX_OUTPUT_BYTES + 1))).toEqual({
      status: "error",
      code: "encodingFailed",
    });
  });

  it("rejects wrong bytes even when the MIME matches the requested format", async () => {
    mockBrowser([100], "image/webp");
    expect(await prepareImage(jpeg(100), { output: "image/webp" })).toEqual({
      status: "error",
      code: "encodingFailed",
    });
  });

  it("maps the verified output types to matching extensions", () => {
    expect(outputExtensions).toEqual({
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
    });
  });

  it("keeps a static PNG at the inclusive boundary and automatically retries when PNG encoding exceeds the limit", async () => {
    function pngAt(size: number) {
      return new File([png, new Uint8Array(size - png.length)], "wrong.jpg", {
        type: "image/png",
      });
    }
    const original = pngAt(MAX_OUTPUT_BYTES);
    const { canvas } = mockBrowser(
      [],
      "image/png",
      pngAt(MAX_OUTPUT_BYTES + 1),
    );
    expect(await prepareImage(original, { output: "image/png" })).toEqual({
      status: "ready",
      unchanged: true,
      blob: original,
    });
    expect(canvas.toBlob).not.toHaveBeenCalled();

    expect(await prepareImage(jpeg(100), { output: "image/png" })).toEqual({
      status: "error",
      code: "limitUnreachable",
    });
    expect(canvas.toBlob.mock.calls.length).toBeGreaterThan(1);
  });

  it("rejects malformed, unsupported and oversized images before decode", async () => {
    const { decode } = mockBrowser([]);
    const corrupt = new File([jpeg(52).slice(0, -2)], "corrupt.jpg", {
      type: "image/jpeg",
    });
    const disguised = new File(["heic"], "photo.jpg", { type: "image/jpeg" });
    expect(await prepareImage(corrupt)).toMatchObject({ code: "invalidImage" });
    expect(await prepareImage(disguised)).toMatchObject({
      code: "unsupportedFormat",
    });
    expect(await prepareImage(jpeg(52, 8000, 7000))).toMatchObject({
      code: "jpegSourceTooManyPixels",
    });
    expect(decode).not.toHaveBeenCalled();
  });

  it("rejects an oversized BMP header and does not decode SVG", async () => {
    const { decode } = mockBrowser([]);
    const fixture = new Uint8Array(
      readFileSync("tests/fixtures/synthetic.bmp"),
    );
    new DataView(fixture.buffer).setInt32(18, 8193, true);
    expect(await prepareImage(new File([fixture], "wide.bmp"))).toMatchObject({
      code: "sourceEdgeTooLarge",
    });
    expect(
      await prepareImage(
        new File(["<svg/>"], "image.svg", { type: "image/svg+xml" }),
      ),
    ).toMatchObject({
      code: "unsupportedFormat",
    });
    expect(decode).not.toHaveBeenCalled();
  });

  it.each([
    [0, "invalidImage"],
    [32 * 1024 * 1024, null],
    [32 * 1024 * 1024 + 1, "inputTooLarge"],
  ])("checks the input byte limit at %i bytes", async (size, code) => {
    const { canvas, decode } = mockBrowser([100]);
    const file = size === 0 ? new File([], "empty.jpg") : jpeg(size);
    const result = await prepareImage(file);
    if (code) {
      expect(result).toEqual({ status: "error", code });
      expect(decode).not.toHaveBeenCalled();
      expect(canvas.toBlob).not.toHaveBeenCalled();
    } else {
      expect(decode).toHaveBeenCalledOnce();
      expect(result).toMatchObject({
        status: "ready",
        unchanged: false,
        blob: { size: 100, type: "image/jpeg" },
      });
    }
  });

  it("accepts a JPEG at both the source edge and pixel limits", async () => {
    const { bitmap, canvas, decode } = mockBrowser([100]);
    const edge = jpeg(52, 8192, 100);
    const pixels = jpeg(52, 8000, 6250);
    decode.mockResolvedValueOnce({ ...bitmap, width: 8192, height: 100 });
    decode.mockResolvedValueOnce({ ...bitmap, width: 4096, height: 3200 });

    expect(await prepareImage(edge)).toEqual({
      status: "ready",
      unchanged: true,
      blob: edge,
    });
    expect(await prepareImage(pixels)).toMatchObject({
      status: "ready",
      unchanged: false,
      blob: { size: 100, type: "image/jpeg" },
    });
    expect(decode).toHaveBeenLastCalledWith(pixels, {
      imageOrientation: "from-image",
      resizeWidth: 4096,
      resizeHeight: 3200,
      resizeQuality: "high",
    });

    expect(await prepareImage(jpeg(52, 8000, 6251))).toEqual({
      status: "error",
      code: "jpegSourceTooManyPixels",
    });
    expect(decode).toHaveBeenCalledTimes(2);
    expect(canvas.toBlob).toHaveBeenCalledOnce();
  });

  it.each([
    ["PNG", 5200, "image/png", null],
    ["PNG", 5201, "image/png", "pngSourceTooManyPixels"],
    ["BMP", 5201, "image/bmp", "imageSourceTooManyPixels"],
  ] as const)(
    "checks %s source dimensions at 5000 x %i",
    async (format, height, mime, code) => {
      const { decode } = mockBrowser([]);
      const bytes =
        format === "PNG"
          ? Buffer.from(png)
          : readFileSync("tests/fixtures/synthetic.bmp");
      if (format === "PNG") {
        bytes.writeUInt32BE(5000, 16);
        bytes.writeUInt32BE(height, 20);
      } else {
        bytes.writeInt32LE(5000, 18);
        bytes.writeInt32LE(height, 22);
      }
      const file = new File([bytes], "photo", { type: mime });
      const result = await prepareImage(file, { output: "image/png" });

      if (code) {
        expect(result).toEqual({ status: "error", code });
        expect(decode).not.toHaveBeenCalled();
      } else {
        expect(result).toEqual({
          status: "ready",
          unchanged: true,
          blob: file,
        });
        expect(decode).toHaveBeenCalledExactlyOnceWith(file, {
          imageOrientation: "from-image",
        });
      }
    },
  );

  it("closes the bitmap if the decoder ignores its resize dimensions", async () => {
    const { decode, bitmap, drawImage } = mockBrowser([]);
    const source = jpeg(52, 8000, 6000);
    decode.mockResolvedValueOnce({ ...bitmap, width: 8000, height: 6000 });
    expect(await prepareImage(source)).toEqual({
      status: "error",
      code: "decodeResizeFailed",
    });
    expect(decode).toHaveBeenCalledExactlyOnceWith(source, {
      imageOrientation: "from-image",
      resizeWidth: 4096,
      resizeHeight: 3072,
      resizeQuality: "high",
    });
    expect(bitmap.close).toHaveBeenCalledOnce();
    expect(drawImage).not.toHaveBeenCalled();
  });

  it("reports decoder rejection for a file with recognizable markers", async () => {
    const { decode } = mockBrowser([]);
    decode.mockRejectedValueOnce(new Error("Decode failed"));
    expect(await prepareImage(jpeg(52))).toMatchObject({
      code: "invalidImage",
    });
  });

  it("rejects an empty encoder result and releases the bitmap and canvas", async () => {
    const { bitmap, canvas } = mockBrowser([]);
    canvas.toBlob.mockImplementationOnce((callback) =>
      callback(new Blob([], { type: "image/jpeg" })),
    );

    expect(await prepareImage(jpeg(MAX_OUTPUT_BYTES + 1))).toEqual({
      status: "error",
      code: "encodingFailed",
    });
    expect(canvas.toBlob).toHaveBeenCalledOnce();
    expect(bitmap.close).toHaveBeenCalledOnce();
    expect(canvas).toMatchObject({ width: 0, height: 0 });
  });

  it("discards and closes a bitmap returned after cancellation during decoding", async () => {
    const { bitmap, decode, canvas } = mockBrowser([]);
    const controller = new AbortController();
    const onDecoded = vi.fn();
    const decodeStarted = Promise.withResolvers<void>();
    const pendingBitmap = Promise.withResolvers<typeof bitmap>();
    decode.mockImplementationOnce(() => {
      decodeStarted.resolve();
      return pendingBitmap.promise;
    });

    const result = prepareImage(jpeg(52), {
      signal: controller.signal,
      onDecoded,
    });
    await decodeStarted.promise;
    controller.abort();
    pendingBitmap.resolve(bitmap);

    expect(await result).toEqual({ status: "error", code: "cancelled" });
    expect(onDecoded).not.toHaveBeenCalled();
    expect(canvas.toBlob).not.toHaveBeenCalled();
    expect(bitmap.close).toHaveBeenCalledOnce();
  });

  it("discards valid bytes from an encode that finishes after cancellation", async () => {
    const { bitmap, canvas } = mockBrowser([]);
    const controller = new AbortController();
    const encodeStarted = Promise.withResolvers<BlobCallback>();
    canvas.toBlob.mockImplementationOnce((callback) =>
      encodeStarted.resolve(callback),
    );

    const result = prepareImage(jpeg(MAX_OUTPUT_BYTES + 1), {
      signal: controller.signal,
    });
    const finish = await encodeStarted.promise;
    controller.abort();
    finish(jpeg(100));

    expect(await result).toEqual({ status: "error", code: "cancelled" });
    expect(canvas.toBlob).toHaveBeenCalledOnce();
    expect(bitmap.close).toHaveBeenCalledOnce();
    expect(canvas).toMatchObject({ width: 0, height: 0 });
  });

  it.each(["decoder failure", "cancellation"])(
    "terminates the HEIC fallback worker after %s",
    async (outcome) => {
      const { decode, canvas } = mockBrowser([]);
      decode.mockRejectedValueOnce(
        new Error("Native HEIC decoder unavailable"),
      );
      const controller = new AbortController();
      const started = Promise.withResolvers<void>();
      const worker = {
        postMessage: vi.fn(() => started.resolve()),
        terminate: vi.fn(),
        onmessage: undefined as ((event: { data: object }) => void) | undefined,
      };
      vi.stubGlobal(
        "Worker",
        class {
          constructor() {
            return worker;
          }
        },
      );
      const file = new File(
        [readFileSync("tests/fixtures/synthetic.heic")],
        "photo.heic",
        { type: "image/heic" },
      );
      const result = prepareImage(file, { signal: controller.signal });
      await started.promise;
      expect(worker.postMessage).toHaveBeenCalledExactlyOnceWith(file);
      if (outcome === "cancellation") controller.abort();
      else worker.onmessage!({ data: {} });

      expect(await result).toEqual({
        status: "error",
        code: outcome === "cancellation" ? "cancelled" : "heicDecodeFailed",
      });
      expect(worker.terminate).toHaveBeenCalledOnce();
      expect(canvas.toBlob).not.toHaveBeenCalled();
    },
  );
});

it("re-encodes even a small JPEG for PDF export rather than embedding original metadata", async () => {
  const source = jpeg(500);
  const { bitmap, drawImage } = mockBrowser([320]);
  const result = await prepareImage(source, { forceEncode: true });
  expect(result).toMatchObject({
    status: "ready",
    unchanged: false,
    blob: { type: "image/jpeg", size: 320 },
  });
  expect(drawImage).toHaveBeenCalledOnce();
  expect(bitmap.close).toHaveBeenCalledOnce();
});

it("rejects a resized output whose encoded dimensions differ from the canvas", async () => {
  mockBrowser([], "image/jpeg", jpeg(200, 99, 80));
  await expect(
    prepareImage(jpeg(400), {
      resize: { mode: "stretch", width: 100, height: 80 },
    }),
  ).resolves.toEqual({ status: "error", code: "encodingFailed" });
});
it("keeps requested pixel dimensions even when no JPEG quality fits", async () => {
  const { canvas } = mockBrowser([], "image/jpeg", jpeg(500, 100, 80));
  const sizes: number[][] = [];
  canvas.toBlob.mockImplementation((callback) => {
    sizes.push([canvas.width, canvas.height]);
    callback(jpeg(500, 100, 80));
  });
  await expect(
    prepareImage(jpeg(400), {
      resize: { mode: "stretch", width: 100, height: 80 },
      maxOutputBytes: 499,
    }),
  ).resolves.toEqual({ status: "error", code: "limitUnreachable" });
  expect(sizes.length).toBeGreaterThan(1);
  expect(sizes.every(([w, h]) => w === 100 && h === 80)).toBe(true);
});
it("bases percentages on a large JPEG's original dimensions after bounded decoding", async () => {
  const { decode, bitmap } = mockBrowser(
    [],
    "image/jpeg",
    jpeg(200, 4000, 3000),
  );
  decode.mockResolvedValueOnce({ ...bitmap, width: 4096, height: 3072 });
  await expect(
    prepareImage(jpeg(500, 8000, 6000), {
      resize: { mode: "percent", value: 50 },
    }),
  ).resolves.toMatchObject({
    status: "ready",
    dimensions: { width: 4000, height: 3000 },
  });
});
