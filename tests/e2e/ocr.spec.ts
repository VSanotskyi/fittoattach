import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { PDFDocument } from "pdf-lib";
import { dictionaries } from "../../src/app/_localized/dictionaries";
import { formatSize } from "../../src/app/_localized/format-size";
import {
  localePath,
  locales,
  supportedLocales,
  type Locale,
} from "../../src/app/_localized/locales";
import { ocrCopy } from "../../src/app/_localized/ocr-copy";
import languages from "../../src/lib/ocr/languages.json";

async function picture(page: Page, print: string) {
  const data = await page.evaluate((value) => {
    const canvas = document.createElement("canvas");
    canvas.width = 1100;
    canvas.height = 230;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, 1100, 230);
    ctx.font = "72px sans-serif";
    ctx.fillStyle = "black";
    ctx.fillText(value, 60, 136);
    return canvas.toDataURL().split(",")[1];
  }, print);
  return {
    name: "synthetic-" + "a".repeat(120) + ".png",
    mimeType: "image/png",
    buffer: Buffer.from(data, "base64"),
  };
}

async function open(page: Page, locale: Locale, language: Locale = locale) {
  const path = localePath(locale, "ocr");
  const unexpected: string[] = [];
  const assets: string[] = [];
  page.context().on("request", (req) => {
    const url = new URL(req.url());
    if (url.protocol === "blob:" || url.protocol === "data:") return;
    if (url.pathname.startsWith("/ocr/") && url.pathname !== path)
      assets.push(url.pathname);
    if (
      req.method() !== "GET" ||
      req.postData() !== null ||
      url.origin !== "http://127.0.0.1:4173" ||
      url.search ||
      !(
        url.pathname === path ||
        url.pathname === "/app-assets/" + locale + ".webmanifest" ||
        url.pathname === "/brand.svg" ||
        url.pathname.startsWith("/_next/static/") ||
        /^\/pdfjs\/[\d.]+\/(legacy\/build\/pdf\.(worker|renderer)\.min\.mjs|wasm\/[\w.-]+)$/.test(
          url.pathname,
        ) ||
        /^\/ocr\/(worker\.min\.js|tesseract-core-(?:simd-|relaxedsimd-)?lstm\.wasm\.js)$/.test(
          url.pathname,
        ) ||
        url.pathname ===
          "/ocr/" + languages[language].code + ".traineddata.gz" ||
        (language === "uk" && url.pathname === "/ocr/eng.traineddata.gz")
      )
    )
      unexpected.push(req.url());
  });
  await page.goto(path);
  return { assets, unexpected };
}

const samples = {
  en: "Summer",
  de: "Berlin",
  fr: "Paris",
  es: "Madrid",
  it: "Milano",
  uk: "Україна",
};
for (const locale of supportedLocales) {
  test(
    "OCR reads printed text in " + locale + (locale === "en" ? " @smoke" : ""),
    async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 740 });
      await page.emulateMedia({
        colorScheme: locale === "uk" ? "dark" : "light",
      });
      const { assets, unexpected } = await open(page, locale);
      const copy = ocrCopy[locale];
      const input = page.locator("main input[type=file]");
      await input.setInputFiles(await picture(page, samples[locale] + " 2026"));
      const select = page.getByRole("combobox", { name: copy.language });
      await expect(select).toHaveText(
        locale === "uk" ? "Українська + English" : locales[locale],
      );
      await expect(page.locator("main")).toContainText(
        formatSize(
          languages[locale].bytes + (locale === "uk" ? languages.en.bytes : 0),
          locale,
        ),
      );
      expect(assets).toEqual([]);
      await page.getByRole("button", { name: copy.start, exact: true }).click();
      const result = page.getByRole("textbox", { name: copy.result });
      await expect(result).toHaveValue(
        new RegExp(samples[locale] + " 2026", "i"),
        { timeout: 20000 },
      );
      const edited = "Текст 2026\n" + samples[locale];
      await result.fill(edited);
      const link = page.getByRole("link", { name: copy.save });
      await expect(link).toHaveAttribute("data-variant", "default");
      const download = page.waitForEvent("download");
      await link.click();
      const output = await download;
      expect(output.suggestedFilename()).toBe("text.txt");
      expect(await readFile(await output.path())).toEqual(Buffer.from(edited));
      expect(assets.filter((path) => path.endsWith(".gz")).sort()).toEqual(
        locale === "uk"
          ? ["/ocr/eng.traineddata.gz", "/ocr/ukr.traineddata.gz"]
          : ["/ocr/" + languages[locale].code + ".traineddata.gz"],
      );
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(320);
      expect(
        await page
          .locator("main [data-slot=card]")
          .evaluate((el) => el.scrollWidth <= el.clientWidth),
      ).toBe(true);
      expect(unexpected).toEqual([]);
    },
  );
}

test("reads scanned pages in order using the selected language and preserves edits after invalid input", async ({
  page,
  browserName,
}) => {
  if (browserName === "chromium")
    await page
      .context()
      .grantPermissions(["clipboard-read", "clipboard-write"]);
  const { assets, unexpected } = await open(page, "uk", "en");
  const copy = ocrCopy.uk;
  const pdf = await PDFDocument.create();
  for (const word of ["First page", "Second page"]) {
    const image = await pdf.embedPng((await picture(page, word)).buffer);
    pdf
      .addPage([1100, 400])
      .drawImage(image, { x: 0, y: 100, width: 1100, height: 230 });
  }
  const input = page.locator("main input[type=file]");
  await input.setInputFiles({
    name: "scan.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await pdf.save()),
  });
  await page.getByRole("combobox", { name: copy.language }).click();
  await page.getByRole("option", { name: "English", exact: true }).click();
  await expect(page.locator("main")).toContainText(
    formatSize(languages.en.bytes, "uk"),
  );
  expect(assets).toEqual([]);
  await page.getByRole("button", { name: copy.start, exact: true }).click();
  const result = page.getByRole("textbox", { name: copy.result });
  await expect(result).toHaveValue("First page\n\nSecond page", {
    timeout: 20000,
  });
  await result.fill("Sentinel");
  await result.press("ControlOrMeta+A");
  await result.press("ControlOrMeta+C");
  await result.fill("Reviewed");
  await page.getByText(copy.copy).and(page.locator("button")).click();
  await expect(page.getByText(copy.copied)).toBeVisible();
  await result.fill("Sentinel");
  await result.press("ControlOrMeta+A");
  await result.press("ControlOrMeta+V");
  await expect(result).toHaveValue("Reviewed");
  await input.setInputFiles({
    name: "bad.png",
    mimeType: "image/png",
    buffer: Buffer.from("invalid"),
  });
  await expect(page.locator("main").getByRole("alert")).toHaveText(
    copy.invalid,
  );
  await expect(result).toHaveValue("Reviewed");
  await input.setInputFiles(await picture(page, "Replacement"));
  const dialog = page.getByRole("dialog");
  await expect(
    dialog.getByRole("button", { name: dictionaries.uk.photo.cancel }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(result).toHaveValue("Reviewed");
  await expect(page.getByRole("button", { name: copy.choose })).toBeFocused();
  expect(unexpected).toEqual([]);
});

test("cancel a language download, recover from a network error and retry", async ({
  page,
}) => {
  const { unexpected } = await open(page, "en");
  const t = ocrCopy.en;
  const start = page.getByRole("button", { name: t.start, exact: true });
  await page
    .locator("main input[type=file]")
    .setInputFiles(await picture(page, "Another try"));
  const model = "**/ocr/eng.traineddata.gz";
  const stalled = Promise.withResolvers<void>();
  await page.context().route(
    model,
    async (route) => {
      stalled.resolve();
      await page
        .getByRole("button", { name: dictionaries.en.photo.cancel })
        .click();
      await route.abort();
    },
    { times: 1 },
  );
  await start.click();
  await stalled.promise;
  await expect(start).toBeEnabled();
  await page
    .context()
    .route(
      model,
      (route) => route.fulfill({ status: 503, body: "Unavailable" }),
      { times: 1 },
    );
  await start.click();
  await expect(page.locator("main").getByRole("alert")).toHaveText(t.failed);
  await start.click();
  await expect(page.getByRole("textbox", { name: t.result })).toHaveValue(
    "Another try",
    { timeout: 15000 },
  );
  expect(unexpected).toEqual([]);
});

test("keeps printed English words with Ukrainian selected", async ({
  page,
}) => {
  const { unexpected } = await open(page, "uk");
  const t = ocrCopy.uk;
  const words = "Україна Google";
  await page
    .locator("main input[type=file]")
    .setInputFiles(await picture(page, words));
  await page.getByRole("button", { name: t.start, exact: true }).click();
  await expect(page.getByRole("textbox", { name: t.result })).toHaveValue(
    words,
    { timeout: 10000 },
  );
  expect(unexpected).toEqual([]);
});

test("reads original PDF text without loading OCR on the Ukrainian page", async ({
  page,
}) => {
  const { assets, unexpected } = await open(page, "uk");
  const t = ocrCopy.uk;
  const pdf = await PDFDocument.create();
  const original = [
    "Search Console / CTR 18.5%",
    "https://example.org/files/200kb/",
  ];
  for (const line of original)
    pdf.addPage([490, 200]).drawText(line, { x: 20, y: 140, size: 20 });
  await page.locator("main input[type=file]").setInputFiles({
    name: "synthetic.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await pdf.save()),
  });
  await page.getByRole("button", { name: t.start, exact: true }).click();
  await expect(page.getByRole("textbox", { name: t.result })).toHaveValue(
    original.join("\n\n"),
    { timeout: 10000 },
  );
  expect(assets).toEqual([]);
  await expect(page.getByText(t.pdfHint)).toBeVisible();
  await page.getByRole("combobox", { name: t.pdfMode }).click();
  await page.getByRole("option", { name: t.scan }).click();
  await expect(page.getByText(t.pdfHint)).toHaveCount(0);
  expect(unexpected).toEqual([]);
});

test("uses OCR only for scanned pages in a mixed document", async ({
  page,
}) => {
  const { assets, unexpected } = await open(page, "uk");
  const t = ocrCopy.uk;
  await page.setViewportSize({ width: 320, height: 740 });
  const pdf = await PDFDocument.create();
  pdf
    .addPage([490, 200])
    .drawText("File size: 200 KB", { x: 20, y: 140, size: 20 });
  const words = "Україна Google";
  const scan = await pdf.embedPng((await picture(page, words)).buffer);
  pdf
    .addPage([1100, 400])
    .drawImage(scan, { x: 0, y: 100, width: 1100, height: 230 });
  pdf.addPage([490, 200]).drawText("CTR 3.25%", { x: 20, y: 140, size: 20 });
  await page.locator("main input[type=file]").setInputFiles({
    name: "mixed.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await pdf.save()),
  });
  await expect(page.getByRole("combobox", { name: t.pdfMode })).toHaveText(
    t.auto,
  );
  await page.getByRole("button", { name: t.start, exact: true }).click();
  await expect(page.getByRole("textbox", { name: t.result })).toHaveValue(
    "File size: 200 KB\n\n" + words + "\n\nCTR 3.25%",
    { timeout: 15000 },
  );
  expect(assets.filter((path) => path.endsWith(".gz")).sort()).toEqual([
    "/ocr/eng.traineddata.gz",
    "/ocr/ukr.traineddata.gz",
  ]);
  expect(unexpected).toEqual([]);
});

const fixedOcrSamples = [
  {
    locale: "en" as const,
    file: "site-dark.png",
    patterns: [/to\s*2\s*MB\s*or\s*less/i, /choose a photo/i],
  },
  {
    locale: "en" as const,
    file: "columns-dark.png",
    patterns: [
      /ALPHA/i,
      /BETA/i,
      /Red apple/i,
      /Blue pear/i,
      /Green leaf/i,
      /Gold star/i,
    ],
  },
  { locale: "en" as const, file: "light-en.png", patterns: [/Summer 2026/i] },
  { locale: "uk" as const, file: "light-uk.png", patterns: [/Україна 2026/i] },
];
for (const sample of fixedOcrSamples) {
  test(`OCR keeps text in ${sample.file}`, async ({ page }) => {
    await open(page, sample.locale);
    const copy = ocrCopy[sample.locale];
    await page
      .locator("main input[type=file]")
      .setInputFiles(`tests/fixtures/ocr/${sample.file}`);
    await page.getByRole("button", { name: copy.start, exact: true }).click();
    const result = page.getByRole("textbox", { name: copy.result });
    for (const pattern of sample.patterns) {
      await expect(result).toHaveValue(pattern, { timeout: 20000 });
    }
  });
}

// Evaluation reports errors against transcripts; it does not assert known OCR mistakes as correct.
const evaluationSamples = [
  {
    locale: "fr" as const,
    file: "fr-light.png",
    reference:
      "VOYAGE À PARIS\nÉté, café et crème brûlée\nDépart : 18 décembre 2026\nÀ bientôt sur la Côte d’Azur",
  },
  {
    locale: "de" as const,
    file: "de-columns-light.png",
    reference: "LINKS RECHTS\nGröße München\nStraße Frühstück\nÜber 42 Öffnung",
    columns:
      "LINKS\nGröße\nStraße\nÜber 42\nRECHTS\nMünchen\nFrühstück\nÖffnung",
  },
  {
    locale: "uk" as const,
    file: "uk-light.png",
    reference:
      "ПОВІДОМЛЕННЯ\nКиїв, 18 грудня 2026\nЇжак і ґанок\nЄдність — важлива",
  },
];
function normalized(text: string) {
  return text.normalize("NFC").replace(/\s+/gu, " ").trim();
}
function characterErrorRate(reference: string, actual: string) {
  const a = Array.from(normalized(reference));
  const b = Array.from(normalized(actual));
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(
        row[j] + 1,
        next[j - 1] + 1,
        row[j - 1] + Number(a[i - 1] !== b[j - 1]),
      );
    }
    row = next;
  }
  return row[b.length] / a.length;
}
for (const sample of evaluationSamples) {
  test(`OCR evaluation ${sample.file}`, async ({ page }, testInfo) => {
    test.setTimeout(60000);
    await open(page, sample.locale);
    const copy = ocrCopy[sample.locale];
    await page
      .locator("main input[type=file]")
      .setInputFiles(`tests/fixtures/ocr/${sample.file}`);
    await page.getByRole("button", { name: copy.start, exact: true }).click();
    const result = page.getByRole("textbox", { name: copy.result });
    await expect(result).not.toHaveValue("", { timeout: 30000 });
    const actual = await result.inputValue();
    const report = {
      file: sample.file,
      reference: sample.reference,
      actual,
      rowCER: characterErrorRate(sample.reference, actual),
      columnCER: sample.columns
        ? characterErrorRate(sample.columns, actual)
        : undefined,
    };
    console.log(JSON.stringify(report));
    await testInfo.attach("ocr-evaluation.json", {
      body: JSON.stringify(report, null, 2),
      contentType: "application/json",
    });
  });
}
