import { expect, test, type Page } from "@playwright/test";
import { blurCopy } from "../../src/app/_localized/blur-copy";
import { cropLabels } from "../../src/app/_localized/crop-labels";
import {
  localePath,
  supportedLocales,
  type Locale,
} from "../../src/app/_localized/locales";

async function load(page: Page, locale: Locale = "en") {
  await page.goto(localePath(locale, "blur-photo"));
  const buffer = Buffer.from(
    await page.evaluate(() => {
      const canvas = document.createElement("canvas");
      canvas.width = 400;
      canvas.height = 240;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, 400, 240);
      ctx.fillStyle = "red";
      ctx.fillRect(0, 0, 200, 240);
      return canvas.toDataURL().split(",")[1];
    }),
    "base64",
  );
  const main = page.locator("main");
  await main
    .locator("input")
    .setInputFiles({ name: "sensitive.png", mimeType: "image/png", buffer });
  await expect(main.locator("canvas")).toBeVisible();
  return main;
}

for (const locale of supportedLocales)
  test("keyboard blur, undo and redo in " + locale, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 680 });
    const main = await load(page, locale);
    const labels = cropLabels[locale];
    const command = (name: string) =>
      main.getByRole("button", { name, exact: true });
    const canvas = main.locator("canvas");
    await canvas.press("ArrowLeft");
    await canvas.press("Escape");
    await expect(command(labels.undo)).toBeDisabled();
    await canvas.press("ArrowRight");
    await canvas.press("Shift+ArrowDown");
    await canvas.press("Enter");
    await expect(command(blurCopy[locale].prepare)).toBeEnabled();
    await command(labels.undo).click();
    await expect(command(blurCopy[locale].prepare)).toBeDisabled();
    await command(labels.redo).click();
    await command(labels.reset).click();
    await expect(command(blurCopy[locale].prepare)).toBeDisabled();
    await command(labels.undo).click();
    await expect(command(blurCopy[locale].prepare)).toBeEnabled();
    for (const colorScheme of ["dark", "light"] as const) {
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

test("exports real blur and an opaque cover, preserving unselected pixels", async ({
  page,
}) => {
  const main = await load(page);
  const requests: string[] = [];
  page.on("request", (r) => {
    if (
      r.url().startsWith("http") &&
      (r.method() !== "GET" ||
        r.url().includes("sensitive") ||
        r.url().includes("/ai/"))
    )
      requests.push(r.url());
  });
  const canvas = main.locator("canvas");
  await canvas.scrollIntoViewIfNeeded();
  const box = (await canvas.boundingBox())!;
  const drag = async (x: number, y: number, x2: number, y2: number) => {
    await page.mouse.move(box.x + x * box.width, box.y + y * box.height);
    await page.mouse.down();
    await page.mouse.move(box.x + x2 * box.width, box.y + y2 * box.height, {
      steps: 5,
    });
    await page.mouse.up();
  };
  await main.getByRole("radio", { name: "Cover" }).click();
  await drag(0.45, 0.45, 0.26, 0.26);
  await main.getByRole("radio", { name: "Blur" }).click();
  await drag(0.2, 0.2, 0.8, 0.8);
  await main.getByRole("button", { name: "Prepare PNG" }).click();
  const download = main.locator("a[download]");
  await expect(download).toHaveAttribute("download", "photo.png");
  const pixels = await download.evaluate(async (el) => {
    const blob = await (await fetch((el as HTMLAnchorElement).href)).blob();
    const img = await createImageBitmap(blob);
    const c = document.createElement("canvas");
    c.width = img.width;
    c.height = img.height;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(img, 0, 0);
    const at = (x: number, y: number) =>
      Array.from(ctx.getImageData(x, y, 1, 1).data);
    return {
      type: blob.type,
      w: img.width,
      h: img.height,
      covered: at(140, 80),
      untouched: at(10, 10),
      edge: at(199, 130),
    };
  });
  expect(pixels).toMatchObject({
    type: "image/png",
    w: 400,
    h: 240,
    covered: [0, 0, 0, 255],
    untouched: [255, 0, 0, 255],
  });
  expect(pixels.edge[1]).toBeGreaterThan(0);
  expect(pixels.edge[1]).toBeLessThan(255);
  await main.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(download).toHaveCount(0);
  await canvas.press("ArrowRight");
  await canvas.press("Enter");
  await expect(
    main.getByRole("button", { name: "Redo", exact: true }),
  ).toBeDisabled();
  expect(requests).toEqual([]);
});

test.describe("touch editing", () => {
  test.use({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 375, height: 700 },
  });
  test("cancels an interrupted drag and undoes a completed gesture", async ({
    page,
  }) => {
    const main = await load(page, "uk");
    const canvas = main.locator("canvas");
    await canvas.scrollIntoViewIfNeeded();
    const box = (await canvas.boundingBox())!;
    const session = await page.context().newCDPSession(page);
    const touch = (
      type: "touchStart" | "touchMove" | "touchEnd" | "touchCancel",
      fraction?: number,
    ) =>
      session.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: fraction
          ? [
              {
                x: box.x + fraction * box.width,
                y: box.y + fraction * box.height,
              },
            ]
          : [],
      });
    const undo = main.getByRole("button", {
      name: cropLabels.uk.undo,
      exact: true,
    });
    await touch("touchStart", 0.2);
    await touch("touchMove", 0.8);
    await touch("touchCancel");
    await expect(undo).toBeDisabled();
    await touch("touchStart", 0.2);
    await touch("touchMove", 0.8);
    await touch("touchEnd");
    await expect(undo).toBeEnabled();
    await undo.tap();
    await expect(undo).toBeDisabled();
  });
});

test("exports a 12 MP phone photo when native PNG encoding fails", async ({
  page,
}) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/blur-photo/");
  const main = page.locator("main");
  await main.locator("input").evaluate(async (input: HTMLInputElement) => {
    const source = document.createElement("canvas");
    source.width = 4032;
    source.height = 3024;
    const ctx = source.getContext("2d")!;
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, 4032, 3024);
    ctx.fillStyle = "red";
    ctx.fillRect(0, 0, 2016, 3024);
    const jpeg = await new Promise<Blob | null>((resolve) =>
      source.toBlob(resolve, "image/jpeg"),
    );
    source.width = source.height = 0;
    const files = new DataTransfer();
    files.items.add(new File([jpeg!], "phone.jpg", { type: "image/jpeg" }));
    input.files = files.files;
    input.dispatchEvent(new Event("change", { bubbles: true }));
  });
  const canvas = main.locator("canvas");
  await expect(canvas).toBeVisible();
  await canvas.press("ArrowRight");
  await canvas.press("Enter");
  await main.getByRole("radio", { name: "Cover" }).click();
  for (let i = 0; i < 15; i++) await canvas.press("ArrowRight");
  await canvas.press("Enter");
  await canvas.evaluate((c: HTMLCanvasElement) => {
    c.toBlob = (cb) => cb(null);
  });
  await main.getByRole("button", { name: "Prepare PNG" }).click();
  const link = main.locator("a[download]");
  await expect(link).toBeVisible({ timeout: 20000 });
  const result = await link.evaluate(async (el: HTMLAnchorElement) => {
    const img = await createImageBitmap(await (await fetch(el.href)).blob());
    const c = document.createElement("canvas");
    c.width = c.height = 1;
    const ctx = c.getContext("2d")!;
    const pixel = (x: number, y: number) => {
      ctx.drawImage(img, x, y, 1, 1, 0, 0, 1, 1);
      return Array.from(ctx.getImageData(0, 0, 1, 1).data);
    };
    const result = [
      img.width,
      img.height,
      pixel(3000, 1512),
      pixel(4000, 3000),
      pixel(2016, 1512),
    ];
    img.close();
    return result;
  });
  expect(result.slice(0, 4)).toEqual([
    4032,
    3024,
    [0, 0, 0, 255],
    [255, 255, 255, 255],
  ]);
  const green = (result[4] as number[])[1];
  expect(green).toBeGreaterThan(0);
  expect(green).toBeLessThan(255);
});
