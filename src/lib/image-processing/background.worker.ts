import { env, InferenceSession, Tensor } from "onnxruntime-web/wasm";
import { maskEdge, modelInput, subjectMask } from "./subject-mask";

env.wasm.numThreads = 1;
env.wasm.wasmPaths = new URL("/ai/runtime/", self.location.origin).href;
self.onmessage = async ({ data }: MessageEvent<Uint8ClampedArray>) => {
  try {
    const session = await InferenceSession.create(
      new URL("/ai/u2netp-309c8469.onnx", self.location.origin).href,
      { executionProviders: ["wasm"] },
    );
    let mask;
    try {
      const input = new Tensor("float32", modelInput(data), [
        1,
        3,
        maskEdge,
        maskEdge,
      ]);
      const output = session.outputNames[0];
      const result = await session.run({ [session.inputNames[0]]: input }, [
        output,
      ]);
      mask = subjectMask(result[output].data as Float32Array);
    } finally {
      await session.release();
    }
    if (mask) self.postMessage(mask, { transfer: [mask.buffer] });
    else self.postMessage("empty");
  } catch {
    self.postMessage("failed");
  }
};
