import { afterEach, expect, it, vi } from "vitest";
import { cutout } from "../../src/lib/image-processing/background";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

function setup() {
  vi.useFakeTimers();
  const bitmap = { width: 800, height: 600, close: vi.fn() };
  vi.stubGlobal("createImageBitmap", async () => bitmap);
  const context = {
    drawImage: vi.fn(),
    fillRect: vi.fn(),
    getImageData: () => ({ data: new Uint8ClampedArray(320 * 320 * 4) }),
    putImageData: vi.fn(),
  };
  const png = new Blob(["encoded"], { type: "image/png" });
  vi.stubGlobal("ImageData", class {});
  vi.stubGlobal("document", {
    createElement: () => ({
      getContext: () => context,
      toBlob: (done: BlobCallback) => done(png),
    }),
  });
  const workers: MockWorker[] = [];
  class MockWorker {
    constructor() {
      workers.push(this);
    }
    terminate = vi.fn();
    postMessage = vi.fn();
    onmessage!: (event: { data: Uint8ClampedArray | string }) => void;
    onmessageerror!: () => void;
  }
  vi.stubGlobal("Worker", MockWorker);
  const controller = new AbortController();
  const start = () => cutout(new File([], "photo.png"), controller.signal);
  return { start, workers, controller, bitmap, png };
}

it("terminates a stalled model after two minutes and allows a fresh attempt", async () => {
  const { start, workers, controller, bitmap, png } = setup();
  const remove = vi.spyOn(controller.signal, "removeEventListener");
  const first = start();
  await vi.advanceTimersByTimeAsync(119999);
  expect(workers[0].postMessage).toHaveBeenCalledOnce();
  expect(workers[0].terminate).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(1);
  expect(await first).toBe("failed");
  expect(workers[0].terminate).toHaveBeenCalledOnce();
  expect(remove).toHaveBeenCalledWith("abort", expect.any(Function));
  expect(bitmap.close).toHaveBeenCalledOnce();
  const retry = start();
  await vi.advanceTimersByTimeAsync(0);
  workers[1].onmessage({ data: new Uint8ClampedArray(320 * 320 * 4) });
  expect(await retry).toBe(png);
  expect(workers[1].terminate).toHaveBeenCalledOnce();
  expect(vi.getTimerCount()).toBe(0);
});

it("cancels active inference and discards late replies", async () => {
  const { start, workers, controller, bitmap } = setup();
  const result = start();
  await vi.advanceTimersByTimeAsync(0);
  controller.abort();
  workers[0].onmessage({ data: "empty" });
  await expect(result).rejects.toMatchObject({ name: "AbortError" });
  expect(workers[0].terminate).toHaveBeenCalledOnce();
  expect(bitmap.close).toHaveBeenCalledOnce();
  expect(vi.getTimerCount()).toBe(0);
});

it("releases the bitmap on a worker message error", async () => {
  const { start, workers, bitmap } = setup();
  const result = start();
  await vi.advanceTimersByTimeAsync(0);
  workers[0].onmessageerror();
  expect(await result).toBe("failed");
  expect(bitmap.close).toHaveBeenCalledOnce();
  expect(workers[0].terminate).toHaveBeenCalledOnce();
  expect(vi.getTimerCount()).toBe(0);
});
