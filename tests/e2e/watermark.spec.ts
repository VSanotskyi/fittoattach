import { expect, test, type Locator, type Page } from "@playwright/test";
import { cropLabels } from "../../src/app/_localized/crop-labels";
import {
  localePath,
  supportedLocales,
  type Locale,
} from "../../src/app/_localized/locales";
import { watermarkCopy } from "../../src/app/_localized/watermark-copy";

async function image(page: Page, name: string, width: number, color = "gray") {
  const data = await page.evaluate(
    ({ color, width }) => {
      const c = document.createElement("canvas");
      c.width = width;
      c.height = 240;
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, c.width, c.height);
      return c.toDataURL().split(",")[1];
    },
    { color, width },
  );
  return { name, mimeType: "image/png", buffer: Buffer.from(data, "base64") };
}

async function openEditor(page: Page, locale: Locale, batch = false) {
  await page.goto(localePath(locale, "watermark-photo"));
  const main = page.locator("main");
  const files = [await image(page, "first.png", 400)];
  if (batch) files.push(await image(page, "second.png", 320));
  await main.locator('input[type="file"]').first().setInputFiles(files);
  await expect(main.locator("canvas")).toBeVisible();
  const copy = watermarkCopy[locale];
  const button = (name: string) =>
    main.getByRole("button", { name, exact: true });
  return {
    main,
    button,
    prepare: button(copy.prepare),
    text: main.getByRole("textbox", { name: copy.text, exact: true }),
  };
}

// Decode the actual output instead of checking only the editor preview.
async function inspect(target: Locator) {
  return target.evaluate(async (el) => {
    let c: HTMLCanvasElement;
    if (el instanceof HTMLCanvasElement) c = el;
    else {
      const blob = await (await fetch((el as HTMLAnchorElement).href)).blob();
      if (blob.type !== "image/png") throw Error("Expected PNG");
      const bitmap = await createImageBitmap(blob);
      c = document.createElement("canvas");
      c.width = bitmap.width;
      c.height = bitmap.height;
      c.getContext("2d")!.drawImage(bitmap, 0, 0);
      bitmap.close();
    }
    const ctx = c.getContext("2d")!;
    let darkest = 255;
    const { data } = ctx.getImageData(0, 0, c.width, c.height);
    let changed = 0,
      blue = 0;
    for (let i = 0; i < data.length; i += 4) {
      darkest = Math.min(darkest, data[i]);
      if (data[i] !== 128 || data[i + 1] !== 128 || data[i + 2] !== 128)
        changed++;
      if (data[i + 2] > data[i] + 10) blue++;
    }
    return { width: c.width, height: c.height, darkest, changed, blue };
  });
}

for (const locale of supportedLocales)
  test("watermark controls fit at 320px in " + locale, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    const { main, text, prepare, button } = await openEditor(page, locale);
    const labels = cropLabels[locale];
    await expect(prepare).toBeDisabled();
    await text.fill("© Studio");
    await expect(prepare).toBeEnabled();
    await main.locator("canvas").press("ArrowLeft");
    await button(labels.undo).click();
    await expect(text).toHaveValue("© Studio");
    await expect(button(labels.redo)).toBeEnabled();
    await button(labels.redo).click();
    await button(labels.reset).click();
    await expect(prepare).toBeDisabled();
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      expect(
        await main.evaluate(
          (el) =>
            document.documentElement.scrollWidth <= innerWidth &&
            [...el.querySelectorAll("button")].every(
              (b) => b.scrollWidth <= b.clientWidth + 1,
            ),
        ),
      ).toBe(true);
    }
  });

test("applies text to a batch, keeps separate histories and marks both PNGs", async ({
  page,
}) => {
  const { main, text, prepare, button } = await openEditor(page, "en", true);
  await text.fill("© Studio");
  await expect(prepare).toBeDisabled();
  await button(watermarkCopy.en.applyAll).click();
  await expect(prepare).toBeEnabled();
  await main.getByRole("radio", { name: /second\.png/ }).click();
  await expect(text).toHaveValue("© Studio");
  await button(cropLabels.en.undo).click();
  await expect(text).toHaveValue("");
  await expect(prepare).toBeDisabled();
  await main.getByRole("radio", { name: /first\.png/ }).click();
  await expect(text).toHaveValue("© Studio");
  await main.getByRole("radio", { name: /second\.png/ }).click();
  await button(cropLabels.en.redo).click();
  await prepare.click();
  const links = main.locator("a[download]");
  await expect(links).toHaveCount(2);
  await expect(links.first()).toHaveAttribute("download", "watermark-1.png");
  await expect(links.last()).toHaveAttribute("download", "watermark-2.png");
  const outputs = await Promise.all([
    inspect(links.first()),
    inspect(links.last()),
  ]);
  expect(outputs.map((o) => o.width).sort()).toEqual([320, 400]);
  for (const output of outputs) {
    expect(output).toMatchObject({ height: 240 });
    expect(output.changed).toBeGreaterThan(10);
    expect(output.changed).toBeLessThan(output.width * output.height);
  }
});

test("renders the selected logo in the saved PNG", async ({ page }) => {
  const { main, prepare, button } = await openEditor(page, "en");
  const logo = await image(page, "logo.png", 240, "blue");
  const picker = page.waitForEvent("filechooser");
  await main
    .getByRole("radio", { name: watermarkCopy.en.logo, exact: true })
    .click();
  await (await picker).setFiles(logo);
  await prepare.click();
  const link = main.locator("a[download]");
  await expect(link).toBeVisible();
  const output = await inspect(link);
  expect(output).toMatchObject({ width: 400, height: 240 });
  expect(output.blue).toBeGreaterThan(10);
  expect(output.changed).toBeLessThan(400 * 240);

  await main
    .getByRole("radio", { name: watermarkCopy.en.text, exact: true })
    .click();
  await expect(prepare).toBeDisabled();
  await button(cropLabels.en.undo).click();
  await expect(main.locator("canvas")).toBeVisible();
  await expect(main.getByRole("alert")).toHaveCount(0);
  await prepare.click();
  await expect(link).toBeVisible();
  expect((await inspect(link)).blue).toBe(output.blue);
  const repeat = button(watermarkCopy.en.repeat);
  await repeat.click();
  await expect(link).toHaveCount(0);
  await expect(repeat).toHaveAttribute("aria-pressed", "true");
  await expect(
    main.getByRole("radio", {
      name: watermarkCopy.en.positions[0],
      exact: true,
    }),
  ).toBeDisabled();
  await prepare.click();
  await expect(link).toBeVisible();
  expect((await inspect(link)).blue).toBeGreaterThan(output.blue);
});

test("invalid replacements keep existing edits and cancellation discards late downloads", async ({
  page,
}) => {
  const { main, text, prepare, button } = await openEditor(page, "en");
  await text.fill("Local");
  await main
    .locator("input[type=file]")
    .first()
    .setInputFiles({
      name: "invalid.jpg",
      mimeType: "image/jpeg",
      buffer: Buffer.from("bad"),
    });
  await expect(main.getByRole("alert")).toHaveText(watermarkCopy.en.invalid);
  await expect(text).toHaveValue("Local");
  await page.evaluate(() => {
    const original = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function (callback, ...args) {
      HTMLCanvasElement.prototype.toBlob = original;
      original.call(
        this,
        (blob) => {
          window.addEventListener("finish-encode", () => callback(blob), {
            once: true,
          });
          document.body.dataset.pending = "yes";
        },
        ...args,
      );
    };
  });
  await prepare.click();
  await expect(page.locator("body")).toHaveAttribute("data-pending", "yes");
  await button("Cancel").click();
  await page.evaluate(() => window.dispatchEvent(new Event("finish-encode")));
  await expect(prepare).toBeEnabled();
  await expect(main.locator("a[download]")).toHaveCount(0);
  await prepare.click();
  await expect(main.locator("a[download]")).toBeVisible();
});

test.describe("touch positioning", () => {
  test.use({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 390, height: 844 },
  });
  test("a drag is one undoable edit", async ({ page }) => {
    const { main, text, button } = await openEditor(page, "uk");
    await text.fill("© Studio");
    const canvas = main.locator("canvas");
    await canvas.scrollIntoViewIfNeeded();
    const rect = (await canvas.boundingBox())!;
    const center = main.getByRole("radio", {
      name: watermarkCopy.uk.positions[4],
      exact: true,
    });
    await expect(center).toHaveAttribute("aria-checked", "true");
    const client = await page.context().newCDPSession(page);
    for (const [type, f] of [
      ["touchStart", 0.5],
      ["touchMove", 0.6],
      ["touchMove", 0.8],
      ["touchEnd", 0],
    ] as const)
      await client.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: f
          ? [{ x: rect.x + f * rect.width, y: rect.y + f * rect.height }]
          : [],
      });
    await expect(center).toHaveAttribute("aria-checked", "false");
    await button(cropLabels.uk.undo).tap();
    await expect(center).toHaveAttribute("aria-checked", "true");
    await expect(text).toHaveValue("© Studio");
  });
});

test("transparency fades rotated, repeated black text in the preview and the saved PNG", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const { main, text, button, prepare } = await openEditor(page, "uk");
  const t = watermarkCopy.uk;
  await text.fill("Fit to attach");
  await main.locator('input[type="color"]').fill("#000000");
  await button(t.repeat).click();
  const slider = (name: string) =>
    main.getByRole("slider", { name, exact: true });
  for (let i = 0; i < 7; i++) await slider(t.size).press("ArrowLeft");
  for (let i = 0; i < 4; i++) await slider(t.angle).press("PageDown");
  await expect(slider(t.angle)).toHaveAttribute("aria-valuenow", "-40");
  const transparency = slider("Прозорість");
  await expect(transparency).toHaveAttribute("aria-valuenow", "25");
  // On a gray (128) background, the darkest pixels should approach gray
  // as the mark fades. Inspect the rendered pixels, not just the slider value.
  for (const [key, value, min, max] of [
    ["Home", 0, 0, 12],
    ["End", 95, 117, 126],
  ] as const) {
    await transparency.press(key);
    await expect(transparency).toHaveAttribute("aria-valuenow", String(value));
    const preview = main.locator("canvas");
    await expect
      .poll(async () => {
        const v = (await inspect(preview)).darkest;
        return v >= min && v <= max;
      })
      .toBe(true);
    await prepare.click();
    const { darkest: saved } = await inspect(main.locator("a[download]"));
    expect(saved).toBeGreaterThanOrEqual(min);
    expect(saved).toBeLessThanOrEqual(max);
    expect((await inspect(preview)).darkest).toBe(saved);
  }
});
