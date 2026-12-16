import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const dist = dirname(require.resolve("onnxruntime-web"));
const model = readFileSync("public/ai/u2netp-309c8469.onnx");
if (
  createHash("sha256").update(model).digest("hex") !==
  "309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8"
)
  throw Error("Unexpected U²-NetP checksum");
const target = "public/ai/runtime";
mkdirSync(target, { recursive: true });
for (const ext of ["mjs", "wasm"]) {
  const file = "ort-wasm-simd-threaded." + ext;
  copyFileSync(join(dist, file), join(target, file));
}
