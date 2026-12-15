import { cpSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const root = dirname(require.resolve("pdfjs-dist/package.json"));
const { version } = require("pdfjs-dist/package.json");
const target = join("public", "pdfjs", version);
mkdirSync(target, { recursive: true });
for (const name of [
  "LICENSE",
  "cmaps",
  "standard_fonts",
  "wasm",
  "iccs",
  "legacy/build/pdf.worker.min.mjs",
  "legacy/build/pdf.renderer.min.mjs",
]) {
  cpSync(join(root, name), join(target, name), { recursive: true });
}
