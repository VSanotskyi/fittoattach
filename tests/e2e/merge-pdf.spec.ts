import { expect, test } from "@playwright/test";
import { PDFDocument } from "pdf-lib";
import { readFile } from "node:fs/promises";
import { supportedLocales, localePath } from "../../src/app/_localized/locales";
import { mergeCopy } from "../../src/app/_localized/merge-copy";
import { imagesCopy } from "../../src/app/_localized/images-copy";
import { cropLabels } from "../../src/app/_localized/crop-labels";
import { pdfLabels } from "../../src/app/_localized/pdf-labels";

async function sample(width: number, count = 1) {
  const doc = await PDFDocument.create();
  for (let i = 0; i < count; i++) {
    const page = doc.addPage([width + i, 600]);
    page.drawText("Sample " + width + " / " + i, { x: 24, y: 540 });
  }
  return {
    name: "private-document-with-a-very-long-filename.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await doc.save()),
  };
}
for (const locale of supportedLocales) {
  test("merge and review PDFs in " + locale, async ({ page }) => {
    const t = mergeCopy[locale],
      labels = imagesCopy[locale],
      edit = cropLabels[locale];
    const requests: string[] = [];
    page.on("request", (req) => {
      if (req.method() !== "GET" || req.url().includes("private-document"))
        requests.push(req.url());
    });
    await page.setViewportSize({ width: 320, height: 720 });
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto(localePath(locale, "merge-pdf"));
    const main = page.locator("main");
    const rows = main.locator("li[data-page]");
    await main
      .locator("input")
      .setInputFiles([await sample(300, 2), await sample(400)]);
    await expect(rows).toHaveCount(3);
    const first = rows.first();
    await first.getByRole("button", { name: labels.remove }).click();
    await main.getByRole("button", { name: edit.undo, exact: true }).click();
    await expect(rows).toHaveCount(3);
    await main.getByRole("button", { name: edit.redo, exact: true }).click();
    await expect(rows).toHaveCount(2);
    await first.getByRole("button", { name: labels.down }).click();
    await first.getByRole("button", { name: edit.rotate }).click();
    await first.getByRole("button", { name: labels.preview }).click();
    const image = page.getByRole("dialog").locator("img");
    await expect(image).toBeVisible();
    await expect
      .poll(() =>
        image.evaluate(
          (el) =>
            el instanceof HTMLImageElement &&
            el.naturalWidth > el.naturalHeight,
        ),
      )
      .toBe(true);
    await page.keyboard.press("Escape");
    await main.getByRole("button", { name: t.menu, exact: true }).click();
    const link = main.locator("a[download]");
    await expect(link).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(320);
    expect(
      await main
        .locator("[data-slot=card]")
        .evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
    const pending = page.waitForEvent("download");
    await link.click();
    const doc = await PDFDocument.load(
      await readFile(await (await pending).path()),
    );
    expect(
      doc.getPages().map((p) => [p.getWidth(), p.getRotation().angle]),
    ).toEqual([
      [400, 90],
      [301, 0],
    ]);
    await main
      .getByRole("button", { name: labels.preview, exact: true })
      .click();
    await expect(image).toBeVisible();
    await page
      .getByRole("button", { name: pdfLabels[locale].next, exact: true })
      .click();
    await expect(image).toBeVisible();
    await page.keyboard.press("Escape");
    await first.getByRole("button", { name: edit.rotate }).click();
    await expect(link).toHaveCount(0);
    expect(requests).toEqual([]);
  });
}
test("drag, keyboard reorder, clear and restore", async ({ page }) => {
  await page.goto("/merge-pdf/");
  const input = page.locator("input[type=file]");
  await input.setInputFiles(await sample(300, 2));
  const rows = page.locator("li[data-page]");
  const handle = rows.first().getByRole("button", { name: /Drag to reorder/ });
  await handle.dragTo(rows.last());
  await expect(rows.first()).toContainText("#2");
  await handle.press("ArrowDown");
  await expect(rows.first()).toContainText("#1");
  await page.getByRole("button", { name: "Clear all" }).click();
  await expect(rows).toHaveCount(0);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(rows).toHaveCount(2);
});
test("rejects invalid additions without replacing the existing pages", async ({
  page,
}) => {
  await page.goto("/merge-pdf/");
  const input = page.locator("input[type=file]");
  const rows = page.locator("li[data-page]");
  await input.setInputFiles(await sample(300));
  await expect(rows).toHaveCount(1);
  await input.setInputFiles("tests/fixtures/password-protected.pdf");
  await expect(page.locator("main").getByRole("alert")).toHaveText(
    pdfLabels.en.locked,
  );
  await input.setInputFiles(await sample(300, 20));
  await expect(page.locator("main").getByRole("alert")).toHaveText(
    mergeCopy.en.limit,
  );
  await input.setInputFiles({
    ...(await sample(300)),
    buffer: Buffer.from("invalid"),
  });
  await expect(page.locator("main").getByRole("alert")).toHaveText(
    pdfLabels.en.invalid,
  );
  await expect(rows).toHaveCount(1);
});

test("cancelling a pending import leaves the next import intact", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const read = File.prototype.arrayBuffer;
    File.prototype.arrayBuffer = async function () {
      if (this.name === "slow.pdf")
        await new Promise<void>((resolve) =>
          window.addEventListener("resume-read", () => resolve(), {
            once: true,
          }),
        );
      return read.call(this);
    };
  });
  await page.goto("/merge-pdf/");
  const input = page.locator("input[type=file]");
  await input.setInputFiles({ ...(await sample(300)), name: "slow.pdf" });
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await input.setInputFiles(await sample(400));
  const rows = page.locator("li[data-page]");
  await expect(rows).toHaveCount(1);
  await page.evaluate(() => window.dispatchEvent(new Event("resume-read")));
  await expect(rows).toContainText("private-document");
  await expect(page.locator("main").getByRole("alert")).toHaveCount(0);
});
