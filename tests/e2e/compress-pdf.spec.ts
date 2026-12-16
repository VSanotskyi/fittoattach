import { test, expect } from "@playwright/test";
import { PDFDocument, PDFName, PDFRawStream } from "pdf-lib";
import { readFile } from "node:fs/promises";
import { compressCopy } from "../../src/app/_localized/compress-copy";
import { pdfLabels } from "../../src/app/_localized/pdf-labels";
import { localePath, supportedLocales } from "../../src/app/_localized/locales";

async function sample(count = 2, jpeg?: Buffer) {
  const doc = await PDFDocument.create();
  for (let i = 0; i < count; i++) {
    const page = doc.addPage([400, 600]);
    page.drawText("Read this page " + (i + 1), { x: 30, y: 520 });
    if (jpeg)
      page.drawImage(await doc.embedJpg(jpeg), {
        x: 0,
        y: 0,
        width: 400,
        height: 400,
      });
  }
  return {
    name: "private.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await doc.save({ useObjectStreams: false })),
  };
}
test.use({ viewport: { width: 320, height: 720 }, hasTouch: true });
for (const locale of supportedLocales)
  test("compress, preview and download in " + locale, async ({ page }) => {
    const t = compressCopy[locale];
    const requests: string[] = [];
    page.on("request", (req) => {
      if (req.method() !== "GET" || req.url().includes("private.pdf"))
        requests.push(req.url());
    });
    await page.goto(localePath(locale, "compress-pdf"));
    await expect(page.locator("h1")).toHaveText(t.title);
    await expect(page.locator('main a[href$="#compress-pdf"]')).toBeVisible();
    const source = await sample();
    await page.locator("input[type=file]").setInputFiles(source);
    await page.locator("main").getByRole("combobox").click();
    await page.getByRole("option", { name: t.lossless }).click();
    await page
      .locator("main")
      .getByRole("button", { name: t.menu, exact: true })
      .click();
    const link = page.locator("a[download]");
    await expect(link).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(320);
    const download = page.waitForEvent("download");
    await link.click();
    const bytes = await readFile(await (await download).path());
    expect(bytes.length).toBeLessThan(source.buffer.length);
    expect((await PDFDocument.load(bytes)).getPageCount()).toBe(2);
    await page.locator("main button[aria-haspopup=dialog]").click();
    await expect(page.getByRole("dialog").locator("img")).toBeVisible();
    await page.keyboard.press("Escape");
    await page.locator("main").getByRole("combobox").click();
    await page.getByRole("option", { name: t.strong }).click();
    await expect(link).toHaveCount(0);
    expect(requests).toEqual([]);
  });
test("shrinks embedded JPEGs without flattening text", async ({ page }) => {
  await page.goto("/compress-pdf/");
  const jpeg = await page.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 640;
    const ctx = c.getContext("2d")!;
    for (let i = 0; i < 640; i++) {
      ctx.fillStyle = "rgb(" + (i % 256) + ",80,110)";
      ctx.fillRect(i, 0, 1, 640);
    }
    return c.toDataURL("image/jpeg", 1).split(",")[1];
  });
  const image = Buffer.from(jpeg, "base64");
  await page.locator("input[type=file]").setInputFiles(await sample(1, image));
  await page.getByRole("button", { name: "Compress PDF", exact: true }).click();
  const download = page.waitForEvent("download");
  await page.locator("a[download]").click();
  const doc = await PDFDocument.load(
    await readFile(await (await download).path()),
  );
  const images = doc.context
    .enumerateIndirectObjects()
    .map(([, obj]) => obj)
    .filter(
      (obj): obj is PDFRawStream =>
        obj instanceof PDFRawStream &&
        obj.dict.get(PDFName.of("Subtype")) === PDFName.of("Image"),
    );
  expect(images).toHaveLength(1);
  expect(images[0].contents.length).toBeLessThan(image.length);
  expect(doc.getPage(0).node.Resources()?.has(PDFName.of("Font"))).toBe(true);
});
test("rejects locked, invalid and over-limit documents and recovers", async ({
  page,
}) => {
  await page.goto("/compress-pdf/");
  const picker = page.locator("input[type=file]");
  const run = page.getByRole("button", { name: "Compress PDF", exact: true });
  for (const [input, message] of [
    ["tests/fixtures/password-protected.pdf", pdfLabels.en.locked],
    [
      {
        name: "bad.pdf",
        mimeType: "application/pdf",
        buffer: Buffer.from("broken"),
      },
      pdfLabels.en.invalid,
    ],
    [await sample(21), compressCopy.en.pages],
  ] as const) {
    await picker.setInputFiles(input);
    await run.click();
    await expect(page.locator("main [role=alert]")).toHaveText(message);
    await expect(page.locator("a[download]")).toHaveCount(0);
  }
  await picker.setInputFiles(await sample());
  await run.click();
  await expect(page.locator("a[download]")).toBeVisible();
});
test("cancel keeps the original ready for another attempt", async ({
  page,
}) => {
  await page.goto("/compress-pdf/");
  await page.locator("input[type=file]").setInputFiles(await sample());
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(
    "**/pdf.worker.min.mjs",
    async (route) => {
      await gate;
      await route.continue();
    },
    { times: 1 },
  );
  const run = page.getByRole("button", { name: "Compress PDF", exact: true });
  await run.click();
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  release();
  await expect(page.locator("a[download]")).toHaveCount(0);
  await run.click();
  await expect(page.locator("a[download]")).toBeVisible();
});

test("rejects a rewrite without savings and clears the previous download on replacement", async ({
  page,
}) => {
  await page.goto("/compress-pdf/");
  const picker = page.locator("input[type=file]");
  const run = page.getByRole("button", { name: "Compress PDF", exact: true });
  const download = page.locator("a[download]");
  await picker.setInputFiles(await sample());
  await run.click();
  await expect(download).toBeVisible();
  const previous = await download.getAttribute("href");
  await picker.setInputFiles({
    name: "broken.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("broken"),
  });
  await expect(page.locator("main [role=alert]")).toHaveText(
    pdfLabels.en.invalid,
  );
  await expect(download).toHaveAttribute("href", previous!);
  const compact = await PDFDocument.create();
  compact.addPage();
  await picker.setInputFiles({
    name: "compact.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await compact.save()),
  });
  await expect(download).toHaveCount(0);
  await expect
    .poll(() =>
      page.evaluate(async (url) => {
        try {
          return (await fetch(url!)).ok;
        } catch {
          return false;
        }
      }, previous),
    )
    .toBe(false);
  await run.click();
  await expect(page.locator("main [role=alert]")).toHaveText(
    compressCopy.en.unchanged,
  );
  await expect(download).toHaveCount(0);
});

test("the inclusive page limit allows all 20 pages and preserves their order", async ({
  page,
}) => {
  await page.goto("/compress-pdf/");
  const data = await PDFDocument.create();
  for (let i = 0; i < 20; i++) data.addPage([400 + i, 600]);
  await page.locator("input[type=file]").setInputFiles({
    name: "twenty.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await data.save({ useObjectStreams: false })),
  });
  await page.getByRole("button", { name: "Compress PDF", exact: true }).click();
  const event = page.waitForEvent("download");
  await page.locator("a[download]").click();
  const pdf = await PDFDocument.load(
    await readFile(await (await event).path()),
  );
  expect(pdf.getPages().map((p) => p.getWidth())).toEqual(
    data.getPages().map((p) => p.getWidth()),
  );
});
