import { afterEach, expect, it, vi } from "vitest";
import { decodeHeifLocally } from "../../src/lib/image-processing/decode-heif";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it("releases the HEIC decoder if a worker never replies", async () => {
  vi.useFakeTimers();
  const terminate = vi.fn();
  vi.stubGlobal(
    "Worker",
    class {
      terminate = terminate;
      postMessage = vi.fn();
    },
  );
  const result = decodeHeifLocally(new Blob());
  const failure = expect(result).rejects.toThrow("timed out");
  await vi.advanceTimersByTimeAsync(30000);
  await failure;
  expect(terminate).toHaveBeenCalledOnce();
});

it("sends the decoded bitmap as a transferable and reports a failed decode without the source", async () => {
  const bitmap = { width: 16, height: 8 };
  const decode = vi
    .fn()
    .mockResolvedValueOnce(bitmap)
    .mockRejectedValueOnce(new Error("bad file"));
  const addEventListener = vi.fn();
  const postMessage = vi.fn();
  vi.stubGlobal("self", { addEventListener, postMessage });
  vi.doMock("heic-to/csp", () => ({ heicTo: decode }));
  try {
    await import("../../src/lib/image-processing/heic.worker");
    const [event, handle] = addEventListener.mock.calls[0];
    expect(event).toBe("message");
    const data = new Blob(["private image"]);
    await handle({ data });
    expect(decode).toHaveBeenCalledWith({ blob: data, type: "bitmap" });
    expect(postMessage).toHaveBeenCalledWith(
      { bitmap },
      { transfer: [bitmap] },
    );
    await handle({ data });
    expect(postMessage).toHaveBeenLastCalledWith({ failed: true });
  } finally {
    vi.doUnmock("heic-to/csp");
  }
});

it.each(["error", "empty", "transfer", "abort", "success"])(
  "cleans up a HEIC worker after %s",
  async (mode) => {
    vi.useFakeTimers();
    const controller = new AbortController();
    const terminate = vi.fn();
    const bitmap = { width: 1, height: 1 };
    vi.stubGlobal(
      "Worker",
      class {
        terminate = terminate;
        onerror?: () => void;
        onmessage?: (event: { data: { bitmap?: typeof bitmap } }) => void;
        postMessage() {
          if (mode === "transfer") throw new Error("transfer");
          if (mode === "error") this.onerror?.();
          if (mode === "empty") this.onmessage?.({ data: {} });
          if (mode === "success") this.onmessage?.({ data: { bitmap } });
        }
      },
    );
    const result = decodeHeifLocally(new Blob(), controller.signal);
    if (mode === "abort") controller.abort();
    if (mode === "success") await expect(result).resolves.toBe(bitmap);
    else if (mode === "abort")
      await expect(result).rejects.toBe(controller.signal.reason);
    else
      await expect(result).rejects.toThrow(
        { error: "unavailable", empty: "failed", transfer: "transfer" }[mode],
      );
    controller.abort();
    expect(terminate).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  },
);
