import { expect, test, type Page } from "@playwright/test";
import { localePath, supportedLocales } from "../../src/app/_localized/locales";
import { backgroundCopy } from "../../src/app/_localized/background-copy";
import { dictionaries } from "../../src/app/_localized/dictionaries";

async function sample(page: Page) {
  const base64 = await page.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = 480;
    c.height = 360;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = "#db3019";
    ctx.beginPath();
    ctx.arc(240, 180, 105, 0, 2 * Math.PI);
    ctx.fill();
    ctx.clearRect(235, 175, 10, 10);
    return c.toDataURL().split(",")[1];
  });
  return {
    name: "private-sample.png",
    mimeType: "image/png",
    buffer: Buffer.from(base64, "base64"),
  };
}

for (const locale of supportedLocales)
  test(
    "loads no AI assets before the user starts processing in " + locale,
    async ({ page }) => {
      const ai: string[] = [];
      page.on("request", (r) => {
        if (r.url().includes("/ai/")) ai.push(r.url());
      });
      await page.setViewportSize({ width: 320, height: 760 });
      await page.goto(localePath(locale, "remove-background"));
      const main = page.locator("main");
      await expect(main.locator("h1")).toHaveText(backgroundCopy[locale].title);
      const notice = main.getByText(backgroundCopy[locale].downloadHint, {
        exact: true,
      });
      await expect(notice).toBeVisible();
      await main.locator("input").setInputFiles(await sample(page));
      await expect(
        main.getByRole("button", {
          name: backgroundCopy[locale].menu,
          exact: true,
        }),
      ).toBeEnabled();
      await expect(notice).toBeVisible();
      for (const colorScheme of ["light", "dark"] as const) {
        await page.emulateMedia({ colorScheme });
        expect(
          await main.evaluate(
            (el) =>
              document.documentElement.scrollWidth <= innerWidth &&
              [...el.querySelectorAll("[data-slot=card],button")].every(
                (node) => node.scrollWidth <= node.clientWidth + 1,
              ),
          ),
        ).toBe(true);
      }
      expect(ai).toEqual([]);
    },
  );
test("runs the real model on-device and preserves source transparency", async ({
  page,
}) => {
  test.setTimeout(120000);
  const requests: string[] = [];
  page.on("request", (r) => {
    if (r.url().startsWith("http")) requests.push(r.method() + " " + r.url());
  });
  await page.goto("/remove-background/");
  const main = page.locator("main");
  await main.locator("input").setInputFiles(await sample(page));
  await main
    .getByRole("button", { name: "Remove background", exact: true })
    .click();
  const link = main.locator("a[download]");
  await expect(link).toBeVisible({ timeout: 90000 });
  expect(
    requests.every(
      (r) =>
        r.startsWith("GET " + new URL(page.url()).origin + "/") &&
        !r.includes("private-sample"),
    ),
  ).toBe(true);
  expect(requests.some((r) => r.endsWith(".onnx"))).toBe(true);
  const data = await link.evaluate(async (el) => {
    const blob = await (await fetch((el as HTMLAnchorElement).href)).blob();
    const bitmap = await createImageBitmap(blob);
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(bitmap, 0, 0);
    const alpha = (x: number, y: number) =>
      ctx.getImageData(x, y, 1, 1).data[3];
    return [
      blob.type,
      bitmap.width,
      bitmap.height,
      alpha(0, 0),
      alpha(210, 180),
      alpha(240, 180),
    ];
  });
  expect(data).toEqual(["image/png", 480, 360, 0, 255, 0]);
  // A valid PNG header alone is insufficient to replace a finished photo.
  const previous = await link.getAttribute("href");
  const { buffer } = await sample(page);
  await main.locator("input").setInputFiles({
    name: "incomplete.png",
    mimeType: "image/png",
    buffer: Buffer.concat([buffer.subarray(0, 33), buffer.subarray(-12)]),
  });
  await expect(main.getByRole("alert")).toHaveText(
    dictionaries.en.photo.errors.invalidImage,
  );
  await expect(link).toHaveAttribute("href", previous!);
  await expect(main.locator("img")).toHaveAttribute("src", previous!);
  await main.getByRole("radio", { name: "Original" }).click();
  await expect(main.locator("img")).toHaveAttribute("alt", "Original");
  await main.getByRole("radio", { name: "PNG" }).click();
  await main.locator("button[aria-haspopup=dialog]").click();
  await expect(page.getByRole("dialog").locator("img")).toBeVisible();
  await page.keyboard.press("Escape");
  await main.getByRole("button", { name: "Reset" }).click();
  await expect(link).toHaveCount(0);
});
test("handles missing model data and cancellation without losing the original", async ({
  page,
}) => {
  await page.goto("/remove-background/");
  const main = page.locator("main");
  await main.locator("input").setInputFiles(await sample(page));
  const run = main.getByRole("button", {
    name: "Remove background",
    exact: true,
  });
  await page.route("**/*.onnx", (r) => r.abort());
  await run.click();
  await expect(main.getByRole("alert")).toHaveText(backgroundCopy.en.failed, {
    timeout: 20000,
  });
  await run.click();
  await main
    .getByRole("button", { name: dictionaries.en.photo.cancel, exact: true })
    .click();
  await expect(run).toBeEnabled();
  await expect(main.locator("img")).toBeVisible();
  await expect(main.locator("a[download]")).toHaveCount(0);
});
