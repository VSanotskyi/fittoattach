import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { PDFDocument } from "pdf-lib";
import {
  localePath,
  supportedLocales,
  type Locale,
} from "../../src/app/_localized/locales";
import { dictionaries } from "../../src/app/_localized/dictionaries";
import { imagesCopy } from "../../src/app/_localized/images-copy";
import { idPhotoCopy } from "../../src/app/_localized/id-photo-copy";
import { cropLabels } from "../../src/app/_localized/crop-labels";
import { pdfLabels } from "../../src/app/_localized/pdf-labels";
import { pdfActions } from "../../src/app/_localized/pdf-actions-copy";
import { inspectImage } from "../../src/lib/image-processing/inspect";

async function openEditor(
  page: Page,
  locale: Locale,
  tool: "organize-pdf" | "id-photo",
) {
  const path = localePath(locale, tool);
  const unexpected: string[] = [];
  page.on("request", (req) => {
    const url = new URL(req.url());
    if (url.protocol === "blob:" || url.protocol === "data:") return;
    if (
      req.method() !== "GET" ||
      req.postData() !== null ||
      url.origin !== "http://127.0.0.1:4173" ||
      url.search ||
      !(
        url.pathname === path ||
        url.pathname === "/app-assets/" + locale + ".webmanifest" ||
        /^\/(?:brand\.svg$|_next\/static\/|pdfjs\/)/.test(url.pathname)
      )
    )
      unexpected.push(url.pathname);
  });
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto(path);
  return unexpected;
}
async function download(page: Page, filename: string) {
  const link = page.locator("a[download]");
  await expect(link).toHaveAttribute("download", filename);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  expect(
    await page
      .locator("main [data-slot=card]")
      .first()
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
  ).toBe(true);
  const pending = page.waitForEvent("download");
  await link.click();
  const file = await pending;
  expect(file.suggestedFilename()).toBe(filename);
  return readFile(await file.path());
}
for (const locale of supportedLocales) {
  const smoke = locale === "en" ? " @smoke" : "";
  test(
    "organize one PDF and check the revised document in " + locale + smoke,
    async ({ page }) => {
      const unexpected = await openEditor(page, locale, "organize-pdf");
      const source = await PDFDocument.create();
      for (const width of [320, 400, 440]) {
        const sheet = source.addPage([width, 620]);
        sheet.drawText("Example " + width, { x: 20, y: 540 });
      }
      const input = page.locator("main input[type=file]");
      await expect(input).not.toHaveAttribute("multiple", "");
      await input.setInputFiles({
        name: "synthetic-" + "x".repeat(140) + ".pdf",
        mimeType: "application/pdf",
        buffer: Buffer.from(await source.save()),
      });
      const main = page.locator("main");
      const rows = main.locator("li[data-page]");
      const labels = imagesCopy[locale],
        edit = cropLabels[locale];
      await expect(rows).toHaveCount(3);
      await rows
        .first()
        .getByRole("button", { name: labels.move })
        .press("ArrowDown");
      await expect(rows.first()).toContainText("#2");
      await rows.first().getByRole("button", { name: edit.rotate }).click();
      await rows.last().getByRole("button", { name: labels.remove }).click();
      await expect(rows).toHaveCount(2);
      await main.getByRole("button", { name: edit.undo, exact: true }).click();
      await expect(rows).toHaveCount(3);
      await main.getByRole("button", { name: edit.redo, exact: true }).click();
      await main
        .getByRole("button", { name: pdfActions[locale].prepare, exact: true })
        .click();
      await main
        .getByRole("button", { name: labels.preview, exact: true })
        .click();
      const dialog = page.getByRole("dialog");
      await expect(dialog.locator("img")).toBeVisible();
      await dialog
        .getByRole("button", { name: pdfLabels[locale].next, exact: true })
        .click();
      await expect(dialog.locator("img")).toBeVisible();
      await page.keyboard.press("Escape");
      const saved = await PDFDocument.load(
        await download(page, "organized.pdf"),
      );
      expect(
        saved.getPages().map((p) => [p.getWidth(), p.getRotation().angle]),
      ).toEqual([
        [400, 90],
        [320, 0],
      ]);
      await input.setInputFiles("tests/fixtures/password-protected.pdf");
      await expect(main.getByRole("alert")).toHaveText(
        pdfLabels[locale].locked,
      );
      await expect(main.locator("a[download]")).toBeVisible();
      await rows.first().getByRole("button", { name: edit.rotate }).click();
      await expect(main.locator("a[download]")).toHaveCount(0);
      expect(unexpected).toEqual([]);
    },
  );
  test(
    "frame an ID photo and verify JPEG pixels in " + locale + smoke,
    async ({ page }) => {
      const unexpected = await openEditor(page, locale, "id-photo");
      const bytes = await page.evaluate(() => {
        const c = document.createElement("canvas");
        c.width = 1200;
        c.height = 600;
        const ctx = c.getContext("2d")!;
        ctx.fillStyle = "red";
        ctx.fillRect(0, 0, 600, 600);
        ctx.fillStyle = "blue";
        ctx.fillRect(600, 0, 600, 600);
        return c.toDataURL().split(",")[1];
      });
      await page.locator("main input[type=file]").setInputFiles({
        name: "synthetic-" + "x".repeat(135) + ".png",
        mimeType: "image/png",
        buffer: Buffer.from(bytes, "base64"),
      });
      const main = page.locator("main"),
        t = idPhotoCopy[locale],
        photo = dictionaries[locale].photo;
      const choice = main.getByRole("combobox", { name: t.dimensions });
      await choice.click();
      await page.getByRole("option", { name: "413 × 531 px" }).click();
      const surface = main.getByRole("application", { name: t.move });
      await surface.scrollIntoViewIfNeeded();
      const r = (await surface.boundingBox())!;
      await page.mouse.move(r.x + r.width * 0.94, r.y + r.height * 0.5);
      await page.mouse.down();
      await page.mouse.move(r.x + r.width * 0.06, r.y + r.height * 0.5, {
        steps: 8,
      });
      await page.mouse.up();
      await main.getByRole("slider").press("ArrowRight");
      await main.getByRole("textbox", { name: photo.sizeLimit }).fill("100");
      await main.getByRole("button", { name: t.prepare }).click();
      const jpg = await download(page, "id-photo.jpg");
      expect(jpg.byteLength).toBeLessThanOrEqual(100000);
      expect(inspectImage(jpg)).toMatchObject({
        mime: "image/jpeg",
        width: 413,
        height: 531,
      });
      await main
        .getByRole("button", {
          name: photo.openPreview.replace("{photo}", "JPEG"),
        })
        .click();
      const img = page.getByRole("dialog").locator("img");
      await expect(img).toBeVisible();
      const actual = await img.evaluate(async (el) => {
        if (!(el instanceof HTMLImageElement)) throw Error("Missing JPEG");
        await el.decode();
        const canvas = document.createElement("canvas");
        canvas.width = el.naturalWidth;
        canvas.height = el.naturalHeight;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(el, 0, 0);
        const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        // The drag selects the blue half. No white guide may be baked in.
        for (let i = 0; i < pixels.length; i += 4)
          if (pixels[i] > 25 || pixels[i + 1] > 25 || pixels[i + 2] < 225)
            return false;
        return true;
      });
      expect(actual).toBe(true);
      await page.keyboard.press("Escape");
      await surface.press("ArrowRight");
      await expect(main.locator("a[download]")).toHaveCount(0);
      expect(unexpected).toEqual([]);
    },
  );
}
