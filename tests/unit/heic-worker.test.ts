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
