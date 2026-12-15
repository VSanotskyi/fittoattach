import { test, expect, type Page } from "@playwright/test";
import { localePath, supportedLocales } from "../../src/app/_localized/locales";
import { resizeCopy } from "../../src/app/_localized/resize-copy";
import { cropLabels } from "../../src/app/_localized/crop-labels";
import { dictionaries } from "../../src/app/_localized/dictionaries";

async function image(page: Page, width = 320, height = 180) {
  const data = await page.evaluate(
    ({ width, height }) => {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "red";
      ctx.fillRect(0, 0, width, height);
      return canvas.toDataURL().split(",")[1];
    },
    { width, height },
  );
  return {
    name: width + ".png",
    mimeType: "image/png",
    buffer: Buffer.from(data, "base64"),
  };
}
async function read(page: Page, n = 0) {
  const rows = page.locator("main ul li");
  const link = (
    (await rows.count()) ? rows.nth(n) : page.locator("main")
  ).locator("a[download]");
  await expect(link).toBeVisible();
  return link.evaluate(async (el) => {
    const blob = await (await fetch((el as HTMLAnchorElement).href)).blob();
    const bmp = await createImageBitmap(blob);
    const ctx = document.createElement("canvas").getContext("2d")!;
    ctx.drawImage(bmp, 0, 0);
    const pixel = Array.from(ctx.getImageData(0, 0, 1, 1).data);
    const size = [bmp.width, bmp.height];
    bmp.close();
    return { size, type: blob.type, bytes: blob.size, pixel };
  });
}
async function select(page: Page, label: string, option: string | RegExp) {
  await page.getByRole("combobox", { name: label, exact: true }).click();
  await page.getByRole("option", { name: option, exact: true }).click();
}

for (const locale of supportedLocales)
  test("mobile resizing and undo in " + locale, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    const t = resizeCopy[locale],
      c = cropLabels[locale];
    await page.goto(localePath(locale, "resize-image"));
    await expect(page.locator("h1")).toHaveText(t.title);
    await page.locator("input[type=file]").setInputFiles(await image(page));
    expect((await read(page)).size).toEqual([160, 90]);
    await select(page, t.mode, /400 × 400/);
    const fitted = await read(page);
    expect(fitted.size).toEqual([400, 400]);
    expect(fitted.type).toBe("image/jpeg");
    expect(fitted.pixel[1]).toBeGreaterThan(245);
    expect(fitted.bytes).toBeLessThanOrEqual(2000000);
    await page.getByRole("radio", { name: t.stretch, exact: true }).click();
    expect((await read(page)).pixel[1]).toBeLessThan(10);
    await page.getByRole("button", { name: c.undo + " · " + t.menu }).click();
    expect((await read(page)).pixel[1]).toBeGreaterThan(245);
    await page.getByRole("button", { name: c.redo + " · " + t.menu }).click();
    expect((await read(page)).pixel[1]).toBeLessThan(10);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(320);
  });

test("invalid dimensions drop the download and editing can recover", async ({
  page,
}) => {
  await page.goto("/resize-image/");
  await page.locator("input[type=file]").setInputFiles(await image(page));
  await select(page, resizeCopy.en.mode, resizeCopy.en.exact);
  const width = page.getByLabel("Width (px)", { exact: true });
  await width.fill("600");
  await page.getByLabel("Height (px)", { exact: true }).fill("500");
  await select(page, dictionaries.en.photo.outputFormat, "PNG");
  expect(await read(page)).toMatchObject({
    size: [600, 500],
    type: "image/png",
    pixel: [0, 0, 0, 0],
  });
  await width.fill("9000");
  await expect(page.locator("a[download]")).toHaveCount(0);
  await expect(page.locator("main [role=alert]")).toBeVisible();
  await width.fill("320");
  expect((await read(page)).size).toEqual([320, 500]);
  await select(page, dictionaries.en.photo.outputFormat, "WebP");
  expect(await read(page)).toMatchObject({
    size: [320, 500],
    type: "image/webp",
  });
});

test("derives independent batch ratios and recalculates after rotation", async ({
  page,
}) => {
  await page.goto("/resize-image/");
  await page
    .locator("input[type=file]")
    .setInputFiles([await image(page, 300, 150), await image(page, 100, 300)]);
  await select(page, resizeCopy.en.mode, "Width");
  await page.getByLabel("Width (px)", { exact: true }).fill("200");
  expect((await read(page)).size).toEqual([200, 100]);
  expect((await read(page, 1)).size).toEqual([200, 600]);
  const c = cropLabels.en;
  await page.getByRole("button", { name: c.edit, exact: true }).first().click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: c.rotate }).click();
  await dialog.getByRole("button", { name: c.apply }).click();
  expect((await read(page)).size).toEqual([200, 400]);
  expect((await read(page, 1)).size).toEqual([200, 600]);
});

test("a strict byte limit never silently reduces the requested pixels", async ({
  page,
}) => {
  await page.goto("/resize-image/");
  const data = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 600;
    const ctx = canvas.getContext("2d")!;
    const noise = ctx.createImageData(600, 600);
    for (let i = 0; i < noise.data.length; i += 4) {
      noise.data[i] = ((i * 17) ^ (i >> 7)) & 255;
      noise.data[i + 1] = ((i >> 2) ^ (i >> 10)) & 255;
      noise.data[i + 2] = ((i >> 5) ^ (i >> 11)) & 255;
      noise.data[i + 3] = 255;
    }
    ctx.putImageData(noise, 0, 0);
    return canvas.toDataURL().split(",")[1];
  });
  await page.locator("input[type=file]").setInputFiles({
    name: "noise.png",
    mimeType: "image/png",
    buffer: Buffer.from(data, "base64"),
  });
  await select(page, resizeCopy.en.mode, /Instagram Post/);
  await select(page, dictionaries.en.photo.outputFormat, "PNG");
  await select(page, dictionaries.en.photo.sizeLimit, /^100\s*KB$/);
  await expect(page.locator("main [role=alert]")).toContainText(/100\s*KB/);
  await expect(page.locator("a[download]")).toHaveCount(0);
  await select(page, dictionaries.en.photo.sizeLimit, /^5\s*MB$/);
  expect((await read(page)).size).toEqual([1080, 1080]);
});

test("groups percentage keystrokes into one undo and drops redo after a new change", async ({
  page,
}) => {
  await page.goto("/resize-image/");
  await page.locator("input[type=file]").setInputFiles(await image(page));
  const input = page.getByLabel("Percentage (%)", { exact: true });
  const undo = page.getByRole("button", {
    name: cropLabels.en.undo + " · " + resizeCopy.en.menu,
  });
  const redo = page.getByRole("button", {
    name: cropLabels.en.redo + " · " + resizeCopy.en.menu,
  });
  await input.fill("");
  await input.pressSequentially("125");
  expect((await read(page)).size).toEqual([400, 225]);
  await undo.click();
  await expect(input).toHaveValue("50");
  expect((await read(page)).size).toEqual([160, 90]);
  await expect(redo).toBeEnabled();
  await input.fill("75");
  await expect(redo).toBeDisabled();
  expect((await read(page)).size).toEqual([240, 135]);
});

test("height scales each photo independently and invalid values block the entire batch", async ({
  page,
}) => {
  await page.goto("/resize-image/");
  await page
    .locator("input[type=file]")
    .setInputFiles([await image(page, 300, 100), await image(page, 100, 300)]);
  await select(page, resizeCopy.en.mode, "Height");
  const input = page.getByLabel("Height (px)", { exact: true });
  await input.fill("90");
  expect((await read(page)).size).toEqual([270, 90]);
  expect((await read(page, 1)).size).toEqual([30, 90]);
  await input.fill("0");
  await expect(input).toHaveAttribute("aria-invalid", "true");
  await expect(page.locator("a[download]")).toHaveCount(0);
  await select(page, dictionaries.en.photo.outputFormat, "PNG");
  await expect(page.locator("a[download]")).toHaveCount(0);
  await input.fill("120");
  expect(await read(page)).toMatchObject({
    type: "image/png",
    size: [360, 120],
  });
  expect(await read(page, 1)).toMatchObject({
    type: "image/png",
    size: [40, 120],
  });
});
