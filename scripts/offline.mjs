import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import ts from "typescript";
import languages from "../src/lib/ocr/languages.json" with { type: "json" };

const require = createRequire(import.meta.url);
const {
  defaultLocale,
  destinations,
  localePath,
  supportedLocales,
} = require("../src/app/_localized/locales.ts");

function filesUnder(folder, pattern) {
  return readdirSync(join("out", folder), { recursive: true })
    .filter((file) => pattern.test(file))
    .map((file) => "/" + folder + "/" + file.replaceAll("\\", "/"));
}

// Only static application resources. Never enumerate the entire public folder.
const bundles = filesUnder("_next/static", /\.(m?js|css)$/);
const routePrefix = "/_next/static/chunks/app/";
const common = [
  "/brand.svg",
  ...filesUnder("app-assets", /^icon-\d+\.png$/),
  "/app-assets/icon-maskable-512.png",
  ...bundles.filter((path) => !path.startsWith(routePrefix)),
  ...filesUnder("pdfjs", /\.(m?js|wasm|bcmap|ttf|pfb|icc)$/),
];
const packs = {
  background: [
    "/ai/u2netp-309c8469.onnx",
    "/ai/runtime/ort-wasm-simd-threaded.mjs",
    "/ai/runtime/ort-wasm-simd-threaded.wasm",
  ],
};
const ocr = [
  "/ocr/worker.min.js",
  ...["", "simd-", "relaxedsimd-"].map(
    (variant) => "/ocr/tesseract-core-" + variant + "lstm.wasm.js",
  ),
];
for (const locale of supportedLocales) {
  const route = (locale === defaultLocale ? "(default)" : locale) + "/";
  packs[locale] = [
    ...bundles.filter((path) => path.startsWith(routePrefix + route)),
    "/app-assets/" + locale + ".webmanifest",
    ...destinations.map((task) => localePath(locale, task)),
  ];
  packs["ocr-" + locale] = [
    ...ocr,
    ...[locale, ...(locale === "uk" ? ["en"] : [])].map(
      (lang) => "/ocr/" + languages[lang].code + ".traineddata.gz",
    ),
  ];
}

const assets = {};
for (const path of new Set([...common, ...Object.values(packs).flat()])) {
  const bytes = readFileSync(
    join("out", path, path.endsWith("/") ? "index.html" : ""),
  );
  assets[path] = {
    size: bytes.length,
    integrity: "sha256-" + createHash("sha256").update(bytes).digest("base64"),
  };
}
const version = readFileSync(".next/BUILD_ID", "utf8").trim();
const { outputText } = ts.transpileModule(
  readFileSync("scripts/offline-worker.ts", "utf8"),
  {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
    },
  },
);
const catalog = JSON.stringify({ version, assets, common, packs });
writeFileSync("out/sw.js", outputText + "\nstartOffline(" + catalog + ");\n");
