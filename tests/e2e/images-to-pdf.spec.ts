import { dictionaries } from "../../src/app/_localized/dictionaries";
import { test, expect, type Page } from "@playwright/test";
import { localePath, supportedLocales } from "../../src/app/_localized/locales";
import { imagesCopy } from "../../src/app/_localized/images-copy";
import { pdfLabels } from "../../src/app/_localized/pdf-labels";
import { cropLabels } from "../../src/app/_localized/crop-labels";
import { siteSeo } from "../../src/app/_localized/seo";

async function photo(page: Page, color: string, type = "image/png") {
  const data = await page.evaluate(
    ({ color, type }) => {
      const canvas = document.createElement("canvas");
      canvas.width = 320;
      canvas.height = 180;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 320, 180);
      return canvas.toDataURL(type).split(",")[1];
    },
    { color, type },
  );
  return {
    name: color + (type === "image/png" ? ".png" : ".jpg"),
    mimeType: type,
    buffer: Buffer.from(data, "base64"),
  };
}
async function previewColor(page: Page) {
  return page
    .getByRole("dialog")
    .getByRole("img")
    .evaluate(async (el) => {
      const img = el as HTMLImageElement;
      await img.decode();
      const ctx = document.createElement("canvas").getContext("2d")!;
      ctx.drawImage(img, 0, 0, 2, 2);
      const [red, , blue] = ctx.getImageData(0, 0, 1, 1).data;
      return red > blue ? "red" : "blue";
    });
}
test.use({ viewport: { width: 320, height: 720 }, hasTouch: true });
for (const locale of supportedLocales) {
  test("creates a local PDF on mobile in " + locale, async ({ page }) => {
    const t = imagesCopy[locale];
    const path = localePath(locale, "images-to-pdf");
    await page.goto(path);
    await expect(page.locator("h1")).toHaveText(t.title);
    await expect(
      page.locator('header nav > a[aria-current="page"]'),
    ).toHaveText(t.menu);
    const { origin } = siteSeo("images-to-pdf");
    if (origin) {
      await expect(page.locator("link[rel=canonical]")).toHaveAttribute(
        "href",
        origin + path,
      );
      await expect(page.locator("head link[hreflang]")).toHaveCount(7);
    }
    await page
      .locator("input[type=file]")
      .setInputFiles([
        await photo(page, "red"),
        await photo(page, "blue", "image/jpeg"),
      ]);
    const link = page.locator("a[download]");
    await expect(link).toHaveAttribute("download", "fit-to-attach.pdf");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(320);
    await page
      .getByRole("button", {
        name: t.down + " · " + pdfLabels[locale].page + " 1",
      })
      .tap();
    await expect(
      page.locator('main [data-slot="card"] ol li').first(),
    ).toContainText("blue.jpg");
    const remove = page.getByRole("button", {
      name: t.remove + " · " + pdfLabels[locale].page + " 1",
    });
    await remove.tap();
    const confirm = page.getByRole("dialog");
    await expect(confirm).toHaveAccessibleDescription(t.confirmRemoval);
    const cancel = confirm.getByRole("button", {
      name: dictionaries[locale].photo.cancel,
      exact: true,
    });
    await expect(cancel).toBeFocused();
    await cancel.tap();
    await expect(remove).toBeFocused();
    await expect(page.locator("li[data-page]")).toHaveCount(2);
    await page.getByRole("button", { name: t.preview }).tap();
    expect(await previewColor(page)).toBe("blue");
    await page
      .getByRole("button", { name: pdfLabels[locale].next, exact: true })
      .tap();
    expect(await previewColor(page)).toBe("red");
    await page.keyboard.press("Escape");
    expect(
      await link.evaluate(async (a) => {
        const file = await (await fetch((a as HTMLAnchorElement).href)).blob();
        return [file.type, file.size <= 5000000, await file.slice(0, 8).text()];
      }),
    ).toEqual(["application/pdf", true, "%PDF-1.4"]);
  });
}

test("rebuilds after drag, page edits, layout, limit, and invalid file removal", async ({
  page,
}) => {
  await page.goto("/images-to-pdf/");
  const input = page.locator("input[type=file]");
  await input.setInputFiles(await photo(page, "red"));
  const link = page.locator("a[download]");
  await expect(link).toBeVisible();
  await input.setInputFiles(await photo(page, "blue"));
  const rows = page.locator('main [data-slot="card"] ol li');
  await expect(link).toBeVisible();
  await rows.first().getByRole("button", { name: /Drag/ }).dragTo(rows.last());
  await expect(rows.first()).toContainText("blue.png");
  const c = cropLabels.en;
  await rows.first().getByRole("button", { name: c.edit, exact: true }).click();
  const modal = page.getByRole("dialog");
  await modal.getByRole("button", { name: c.rotate }).click();
  await modal.getByRole("button", { name: c.apply }).click();
  await expect(link).toBeVisible();
  await expect(
    rows.first().getByRole("button", { name: c.undo }),
  ).toBeEnabled();
  await expect(rows.last().getByRole("button", { name: c.undo })).toHaveCount(
    0,
  );
  await page.getByRole("combobox", { name: "Page size" }).click();
  await page.getByRole("option", { name: "Letter" }).click();
  await page.getByRole("combobox", { name: "PDF size limit" }).click();
  await page.getByRole("option", { name: /500/ }).click();
  await expect(link).toBeVisible();
  expect(
    await link.evaluate(async (a) => {
      const file = await (await fetch((a as HTMLAnchorElement).href)).blob();
      return [
        file.size <= 500000,
        (await file.text()).match(/MediaBox \[.*?\]/g),
      ];
    }),
  ).toEqual([
    true,
    ["MediaBox [0 0 612.0000 792.0000]", "MediaBox [0 0 792.0000 612.0000]"],
  ]);
  // Simulate a competing route announcement outside the tool.
  await page.evaluate(() =>
    document.body.insertAdjacentHTML(
      "beforeend",
      '<div role="alert">Route announcement</div>',
    ),
  );
  await input.setInputFiles({
    name: "bad.png",
    mimeType: "image/png",
    buffer: Buffer.from("bad"),
  });
  await expect(page.locator("main").getByRole("alert")).toBeVisible();
  await expect(link).toHaveCount(0);
  await rows
    .last()
    .getByRole("button", { name: /Remove/ })
    .click();
  await expect(modal.getByRole("button", { name: "Cancel" })).toBeFocused();
  await modal.getByRole("button", { name: "Remove", exact: true }).click();
  await expect(link).toBeVisible();
  const url = await link.getAttribute("href");
  const clear = page.getByRole("button", { name: "Clear all", exact: true });
  await clear.click();
  await expect(modal.getByRole("button", { name: "Cancel" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(clear).toBeFocused();
  await expect(rows).toHaveCount(2);
  await expect(rows.first()).toContainText("blue.png");
  await expect(
    rows.first().getByRole("button", { name: c.undo }),
  ).toBeEnabled();
  await expect(link).toHaveAttribute("href", url!);
  await clear.click();
  await modal.getByRole("button", { name: "Clear all" }).click();
  await expect(page.getByRole("button", { name: "Add photos" })).toBeFocused();
  await expect(rows).toHaveCount(0);
  await expect(page.locator("main [data-guide] ol li")).toHaveCount(3);
  await expect(link).toHaveCount(0);
});

test("requires consent for a transparent page and releases the old PDF", async ({
  page,
}) => {
  await page.goto("/images-to-pdf/");
  const input = page.locator("input[type=file]");
  await input.setInputFiles("tests/fixtures/synthetic.heic");
  const link = page.locator("a[download]");
  await expect(link).toBeVisible();
  const old = await link.getAttribute("href");
  await input.setInputFiles(await photo(page, "transparent"));
  await expect(link).toHaveCount(0);
  expect(
    await page.evaluate(
      async (url) =>
        fetch(url!).then(
          () => true,
          () => false,
        ),
      old,
    ),
  ).toBe(false);
  await page
    .getByRole("button", { name: dictionaries.en.photo.confirm, exact: true })
    .click();
  await expect(link).toBeVisible();
  const download = page.waitForEvent("download");
  await link.click();
  expect((await download).suggestedFilename()).toBe("fit-to-attach.pdf");
});

test("rejects a twenty-first photo without losing the existing document", async ({
  page,
}) => {
  await page.goto("/images-to-pdf/");
  const input = page.locator("input[type=file]");
  const red = await photo(page, "red");
  const images = Array.from({ length: 20 }, (_, index) => ({
    ...red,
    name: "photo-" + index + ".png",
  }));
  await input.setInputFiles(images.slice(0, 19));
  const download = page.locator("a[download]");
  await expect(download).toBeVisible({ timeout: 15000 });
  const previous = await download.getAttribute("href");
  await input.setInputFiles(images.slice(0, 2));
  await expect(page.locator("main").getByRole("alert")).toHaveText(
    dictionaries.en.photo.batchLimit,
  );
  await expect(download).toHaveAttribute("href", previous!);
  await expect(page.locator('main [data-slot="card"] ol li')).toHaveCount(19);
  await input.setInputFiles(images[19]);
  await expect(page.locator("main").getByRole("alert")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: imagesCopy.en.add }),
  ).toBeDisabled();
  await expect(download).toBeVisible({ timeout: 15000 });
  await expect(download).not.toHaveAttribute("href", previous!);
  expect(
    await download.evaluate(async (el) => {
      const file = await (await fetch((el as HTMLAnchorElement).href)).blob();
      return (await file.text()).match(/\/Type \/Page\b/g)?.length;
    }),
  ).toBe(20);
});

test("a failed PDF preview can be closed and retried without losing the download", async ({
  page,
}) => {
  await page.goto("/images-to-pdf/");
  await page
    .locator("input[type=file]")
    .setInputFiles(await photo(page, "red"));
  const link = page.locator("a[download]");
  await expect(link).toBeVisible();
  const url = await link.getAttribute("href");
  await page.evaluate(() => {
    const read = File.prototype.arrayBuffer;
    File.prototype.arrayBuffer = function () {
      if (this.type === "application/pdf") {
        File.prototype.arrayBuffer = read;
        return Promise.reject(new Error("Failed to read local PDF"));
      }
      return read.call(this);
    };
  });
  const preview = page.getByRole("button", { name: imagesCopy.en.preview });
  await preview.click();
  await expect(page.getByRole("dialog").getByRole("alert")).toHaveText(
    dictionaries.en.photo.previewUnavailable,
  );
  await page.keyboard.press("Escape");
  await expect(link).toHaveAttribute("href", url!);
  await preview.click();
  expect(await previewColor(page)).toBe("red");
});

test("uses native photo dimensions without margins and forces landscape on A5", async ({
  page,
}) => {
  await page.goto("/images-to-pdf/");
  const t = imagesCopy.en;
  async function choose(label: string, value: string) {
    await page.getByRole("combobox", { name: label }).click();
    await page.getByRole("option", { name: value, exact: true }).click();
  }
  await choose(t.paper, t.original);
  await choose(t.margin, "0");
  await page
    .locator("input[type=file]")
    .setInputFiles(await photo(page, "blue"));
  const download = page.locator("a[download]");
  async function dimensions() {
    await expect(download).toBeVisible();
    return download.evaluate(async (el) => {
      const pdf = await (await fetch((el as HTMLAnchorElement).href)).text();
      return pdf
        .match(/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/)
        ?.slice(1)
        .map(Number);
    });
  }
  expect(await dimensions()).toEqual([240, 135]);
  await choose(t.paper, "A5");
  await choose(t.orientation, t.landscape);
  const size = await dimensions();
  expect(size?.[0]).toBeCloseTo((210 * 72) / 25.4);
  expect(size?.[1]).toBeCloseTo((148 * 72) / 25.4);
});
