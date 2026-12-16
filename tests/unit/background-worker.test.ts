import { afterEach, expect, it, vi } from "vitest";
import { maskEdge } from "../../src/lib/image-processing/subject-mask";

const session = vi.hoisted(() => ({
  run: vi.fn(),
  release: vi.fn(),
  inputNames: ["image"],
  outputNames: ["mask"],
}));
vi.mock("onnxruntime-web/wasm", () => ({
  env: { wasm: {} },
  InferenceSession: { create: async () => session },
  Tensor: class {},
}));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it("returns an empty result for a uniform mask and transfers only the mask on success", async () => {
  const worker = {
    location: { origin: "https://release.example.org" },
    postMessage: vi.fn(),
    onmessage: vi.fn(),
  };
  vi.stubGlobal("self", worker);
  await import("../../src/lib/image-processing/background.worker");
  const data = new Uint8ClampedArray(maskEdge * maskEdge * 4);
  const scores = new Float32Array(maskEdge * maskEdge);
  session.run.mockResolvedValue({ mask: { data: scores } });
  await worker.onmessage({ data });
  expect(worker.postMessage).toHaveBeenCalledWith("empty");
  scores[0] = 1;
  await worker.onmessage({ data });
  const [mask, options] = worker.postMessage.mock.calls[1];
  expect(mask[3]).toBe(255);
  expect(mask[7]).toBe(0);
  expect(options.transfer).toHaveLength(1);
  expect(options.transfer[0]).toBe(mask.buffer);
  expect(mask.buffer).not.toBe(data.buffer);
  expect(session.release).toHaveBeenCalledTimes(2);
  session.run.mockRejectedValueOnce(new Error("model failed"));
  await worker.onmessage({ data });
  expect(worker.postMessage).toHaveBeenLastCalledWith("failed");
  expect(session.release).toHaveBeenCalledTimes(3);
});
