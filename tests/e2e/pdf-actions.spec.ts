import { test, expect, type Page, type Locator } from "@playwright/test";
import { PDFDocument, degrees } from "pdf-lib";
import { unzipSync } from "fflate";
import { readFile } from "node:fs/promises";
import { localePath, supportedLocales } from "../../src/app/_localized/locales";
import { pdfActions } from "../../src/app/_localized/pdf-actions-copy";
import { pdfLabels } from "../../src/app/_localized/pdf-labels";
import { imagesCopy } from "../../src/app/_localized/images-copy";

async function sample() {
  const doc = await PDFDocument.create();
  for (let i = 1; i <= 3; i++) {
    const page = doc.addPage([300 + i, 500]);
    page.setCropBox(10, 20, 270, 450);
    if (i === 2) page.setRotation(degrees(90));
    page.drawText("Example " + i, { x: 24, y: 420 });
  }
  return {
    name: "synthetic-private-" + "x".repeat(150) + ".pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await doc.save()),
  };
}
async function download(page: Page, item: Locator) {
  const pending = page.waitForEvent("download");
  await item.click();
  return readFile(await (await pending).path());
}
async function layout(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  expect(
    await page
      .locator("main [data-slot=card]")
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
  ).toBe(true);
}
for (const locale of supportedLocales) {
  test(
    "split and sign locally in " + locale + (locale === "en" ? " @smoke" : ""),
    async ({ page }) => {
      const file = await sample(),
        pdf = pdfLabels[locale],
        copy = pdfActions[locale],
        sign = copy["sign-pdf"];
      await page.setViewportSize({ width: 320, height: 700 });
      const main = page.locator("main");
      const button = (name: string) =>
        main.getByRole("button", { name, exact: true });
      const input = main.locator("input[type=file]");
      const downloads = main.locator("a[download]");
      const requests: string[] = [];
      page.on("request", (request) => {
        const url = new URL(request.url());
        if (url.protocol === "blob:" || url.protocol === "data:") return;
        if (
          request.method() !== "GET" ||
          request.postData() !== null ||
          url.origin !== "http://127.0.0.1:4173" ||
          url.search ||
          !(
            url.pathname === "/app-assets/" + locale + ".webmanifest" ||
            url.pathname === localePath(locale, "split-pdf") ||
            url.pathname === localePath(locale, "sign-pdf") ||
            /^\/(?:_next\/static\/|pdfjs\/|brand\.svg$)/.test(url.pathname)
          )
        )
          requests.push(url.pathname);
      });
      await page.goto(localePath(locale, "split-pdf"));
      await input.setInputFiles(file);
      const ranges = main.getByRole("textbox");
      await ranges.fill("1-3,3");
      await expect(main.getByRole("alert")).toHaveText(
        copy["split-pdf"].invalid,
      );
      await expect(button(copy.prepare)).toBeDisabled();
      await ranges.fill("2-3,1");
      await expect(main.getByRole("listitem")).toHaveCount(2);
      await button(pdf.page + " 2").click();
      await expect(page.getByRole("dialog").locator("img")).toBeVisible();
      await page.keyboard.press("Escape");
      await button(copy.prepare).click();
      await expect(downloads).toHaveCount(2);
      await layout(page);
      const part = await download(page, downloads.first());
      const parts = unzipSync(await download(page, button(pdf.zip)));
      expect(Object.keys(parts)).toEqual(["pages-2-3.pdf", "pages-1.pdf"]);
      expect(Buffer.from(parts["pages-2-3.pdf"]).equals(part)).toBe(true);
      expect(
        (await PDFDocument.load(part)).getPages().map((p) => p.getWidth()),
      ).toEqual([302, 303]);
      expect(
        (await PDFDocument.load(parts["pages-1.pdf"])).getPage(0).getWidth(),
      ).toBe(301);
      await button(copy["split-pdf"].each).click();
      await expect(downloads).toHaveCount(0);
      await expect(main.getByRole("listitem")).toHaveCount(3);
      await page.goto(localePath(locale, "sign-pdf"));
      await input.setInputFiles(file);
      await button(pdf.next).click();
      await expect(main.locator("fieldset").getByRole("status")).toHaveText(
        pdf.page + " 2 / 3",
      );
      const pad = main.getByRole("application", { name: sign.pad });
      await pad.scrollIntoViewIfNeeded();
      const rect = (await pad.boundingBox())!;
      await page.mouse.move(rect.x + 15, rect.y + 25);
      await page.mouse.down();
      await page.mouse.move(rect.x + 90, rect.y + 55, { steps: 5 });
      await page.mouse.move(rect.x + 160, rect.y + 16, { steps: 5 });
      await page.mouse.up();
      await button(sign.place).click();
      const placement = main.getByRole("application", { name: sign.move });
      await placement.press("ArrowRight");
      await main.getByRole("slider", { name: sign.size }).press("ArrowRight");
      await button(sign.undo).click();
      await expect(placement).toHaveCount(0);
      await button(sign.place).click();
      const previewInk = await placement.locator("path").evaluate((path) => {
        if (!(path instanceof SVGGraphicsElement)) throw Error("Missing ink");
        const matrix = path.getScreenCTM();
        const page = path.ownerSVGElement?.parentElement?.parentElement;
        if (!matrix || !page) throw Error("Missing page geometry");
        const frame = page.getBoundingClientRect();
        const bounds = path.getBBox();
        const a = new DOMPoint(bounds.x, bounds.y).matrixTransform(matrix);
        const b = new DOMPoint(
          bounds.x + bounds.width,
          bounds.y + bounds.height,
        ).matrixTransform(matrix);
        return {
          minX: (Math.min(a.x, b.x) - frame.left) / frame.width,
          maxX: (Math.max(a.x, b.x) - frame.left) / frame.width,
          minY: (Math.min(a.y, b.y) - frame.top) / frame.height,
          maxY: (Math.max(a.y, b.y) - frame.top) / frame.height,
        };
      });
      await button(copy.prepare).click();
      await expect(downloads).toHaveCount(1);
      await layout(page);
      const signed = await PDFDocument.load(await download(page, downloads));
      expect(signed.getPageCount()).toBe(3);
      expect(signed.getPage(1).getRotation().angle).toBe(90);
      await main
        .getByRole("button", {
          name: imagesCopy[locale].preview + " · signed.pdf",
        })
        .click();
      const dialog = page.getByRole("dialog");
      await dialog.getByRole("button", { name: pdf.next, exact: true }).click();
      const image = dialog.locator("img");
      await expect(image).toBeVisible();
      const ink = await image.evaluate((img) => {
        if (!(img instanceof HTMLImageElement)) throw Error("Missing preview");
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(img, 0, 0);
        const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        const xs = [],
          ys = [];
        for (let i = 0; i < data.length; i += 4)
          if (data[i + 2] - data[i] > 40) {
            xs.push(((i / 4) % canvas.width) / canvas.width);
            ys.push(Math.floor(i / 4 / canvas.width) / canvas.height);
          }
        return {
          pixels: ys.length,
          minX: Math.min(...xs),
          maxX: Math.max(...xs),
          minY: Math.min(...ys),
          maxY: Math.max(...ys),
        };
      });
      expect(ink.pixels).toBeGreaterThan(100);
      for (const key of ["minX", "maxX", "minY", "maxY"] as const) {
        expect(Math.abs(ink[key] - previewInk[key])).toBeLessThan(0.025);
      }
      await page.keyboard.press("Escape");
      await placement.scrollIntoViewIfNeeded();
      const box = (await placement.boundingBox())!;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.mouse.move(
        box.x + box.width / 2 - 20,
        box.y + box.height / 2 - 15,
        { steps: 4 },
      );
      await page.mouse.up();
      await expect
        .poll(async () => (await placement.boundingBox())!.x)
        .toBeLessThan(box.x - 10);
      await placement.press("ArrowDown");
      await expect(downloads).toHaveCount(0);
      expect(requests).toEqual([]);
    },
  );
}
