import { copyFileSync, mkdirSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import languages from "../src/lib/ocr/languages.json" with { type: "json" };

const require = createRequire(import.meta.url);
const entry = require.resolve("tesseract.js/package.json");
const root = dirname(entry);
const core = dirname(
  createRequire(entry).resolve("tesseract.js-core/package.json"),
);
const target = "public/ocr";
mkdirSync(target, { recursive: true });
function copy(source, name) {
  copyFileSync(source, join(target, name));
}

for (const file of ["worker.min.js", "worker.min.js.LICENSE.txt"])
  copy(join(root, "dist", file), file);
copy(join(root, "LICENSE.md"), "TESSERACT-LICENSE.txt");
copy(join(core, "LICENSE"), "CORE-LICENSE.txt");

// The worker selects one LSTM build based on browser SIMD support.
for (const variant of ["", "simd-", "relaxedsimd-"]) {
  const file = `tesseract-core-${variant}lstm.wasm.js`;
  copy(join(core, file), file);
}

for (const { code, bytes } of Object.values(languages)) {
  const file = code + ".traineddata.gz";
  const source = require.resolve(
    `@tesseract.js-data/${code}/4.0.0_best_int/${file}`,
  );
  if (statSync(source).size !== bytes)
    throw Error("Update OCR download size for " + code);
  copy(source, file);
}
