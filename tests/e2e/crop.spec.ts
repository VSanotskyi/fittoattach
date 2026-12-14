import { test, expect, type Page, type Locator } from "@playwright/test";

async function sample(page: Page, transparent = false) {
  const data = await page.evaluate((alpha) => {
    const c = document.createElement("canvas");
    c.width = 240;
    c.height = 120;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "red";
    ctx.fillRect(0, 0, 120, 120);
    if (!alpha) {
      ctx.fillStyle = "blue";
      ctx.fillRect(120, 0, 120, 120);
    }
    return c.toDataURL("image/png").split(",")[1];
  }, transparent);
  return {
    name: "sample.png",
    mimeType: "image/png",
    buffer: Buffer.from(data, "base64"),
  };
}

async function dimensions(link: Locator) {
  await expect(link).toBeVisible();
  return link.evaluate(async (element) => {
    const blob = await (
      await fetch((element as HTMLAnchorElement).href)
    ).blob();
    const bitmap = await createImageBitmap(blob);
    const size = [bitmap.width, bitmap.height];
    bitmap.close();
    return size;
  });
}
const button = (scope: Page | Locator, name: string) =>
  scope.getByRole("button", { name, exact: true });

test("keeps independent histories and original pixels for duplicate filenames", async ({
  page,
}) => {
  await page.goto("/");
  const sampleFile = await sample(page);
  await page
    .locator("input[type=file]")
    .setInputFiles([sampleFile, sampleFile]);
  const rows = page.locator("li").filter({ has: page.locator("a[download]") });
  await expect(rows).toHaveCount(2);
  const first = page
    .locator("li")
    .filter({ has: button(page, "Crop") })
    .first();
  const links = page.locator("a[download]");
  const untouched = await links.last().getAttribute("href");
  const dialog = page.getByRole("dialog");
  await button(first, "Crop").click();
  await dialog.getByRole("radio", { name: "1:1", exact: true }).click();
  await button(dialog, "Rotate 90°").click();
  await button(dialog, "Apply").click();
  await expect(links).toHaveCount(2);
  expect(await dimensions(links.first())).toEqual([120, 120]);
  expect(await links.last().getAttribute("href")).toBe(untouched);
  await button(first, "Undo").click();
  await button(first, "Undo").click();
  await expect(links).toHaveCount(2);
  expect(await dimensions(links.first())).toEqual([240, 120]);
  await button(first, "Redo").click();
  await expect(links).toHaveCount(2);
  expect(await dimensions(links.first())).toEqual([120, 120]);
  await button(rows.last(), "Crop").click();
  await button(dialog, "Rotate 90°").click();
  await button(dialog, "Apply").click();
  await expect(links).toHaveCount(2);
  expect(await dimensions(links.last())).toEqual([120, 240]);
  await page.getByRole("combobox", { name: "Output format" }).click();
  await page.getByRole("option", { name: "PNG", exact: true }).click();
  await expect(links).toHaveCount(2);
  expect(await dimensions(links.first())).toEqual([120, 120]);
  expect(await dimensions(links.last())).toEqual([120, 240]);
  await button(first, "Undo").click();
  await expect(first).toContainText("Use the original");
  expect(await dimensions(links.last())).toEqual([120, 240]);
});

test("only checks transparency inside the selected area", async ({ page }) => {
  await page.goto("/");
  await page
    .locator("input[type=file]")
    .setInputFiles(await sample(page, true));
  await expect(button(page, "Use white background")).toBeVisible();
  await button(page, "Crop").click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("radio", { name: "1:1", exact: true }).click();
  const area = dialog.getByRole("group", { name: "Crop area" });
  await area.focus();
  for (let i = 0; i < 6; i++) await page.keyboard.press("Shift+ArrowLeft");
  await button(dialog, "Apply").click();
  expect(await dimensions(page.locator("a[download]"))).toEqual([120, 120]);
  await button(page, "Undo").click();
  await expect(button(page, "Use white background")).toBeVisible();
});

test.describe("mobile crop", () => {
  test.use({
    viewport: { width: 320, height: 680 },
    hasTouch: true,
    isMobile: true,
  });
  test("pinches, pans, and undoes each gesture in one step", async ({
    page,
  }) => {
    await page.goto("/");
    await page.locator("input[type=file]").setInputFiles(await sample(page));
    await button(page, "Crop").tap();
    const dialog = page.getByRole("dialog");
    const area = dialog.getByRole("group", { name: "Crop area" });
    const box = await area.boundingBox();
    if (!box) throw new Error("Missing crop surface");
    const session = await page.context().newCDPSession(page);
    async function touch(
      type: "touchStart" | "touchMove" | "touchEnd",
      ...points: number[]
    ) {
      await session.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: points.map((x, id) => ({
          x: box!.x + x * box!.width,
          y: box!.y + box!.height / 2,
          id,
        })),
      });
    }
    await touch("touchStart", 0.4, 0.6);
    await touch("touchMove", 0.3, 0.7);
    await expect(dialog).toContainText("120 × 60 px");
    await touch("touchEnd");
    await touch("touchStart", 0.5);
    await touch("touchMove", 0.25);
    await touch("touchEnd");
    await button(dialog, "Undo").tap();
    await expect(dialog).toContainText("120 × 60 px");
    await button(dialog, "Undo").tap();
    await expect(dialog).toContainText("240 × 120 px");
    await button(dialog, "Redo").tap();
    await button(dialog, "Apply").tap();
    expect(await dimensions(page.locator("a[download]"))).toEqual([120, 60]);
  });
  for (const [path, crop, apply] of [
    ["/", "Crop", "Apply"],
    ["/uk/", "Обрізати", "Застосувати"],
    ["/fr/", "Recadrer", "Appliquer"],
    ["/it/", "Ritaglia", "Applica"],
    ["/de/", "Zuschneiden", "Anwenden"],
    ["/es/", "Recortar", "Aplicar"],
  ]) {
    test(`applies a crop and cancels the next edit at ${path}`, async ({
      page,
    }) => {
      await page.goto(path);
      await page.locator("input[type=file]").setInputFiles(await sample(page));
      const dialog = page.getByRole("dialog"),
        download = page.locator("a[download]");
      await button(page, crop).tap();
      await dialog.getByRole("radio", { name: "1:1", exact: true }).tap();
      await expect(dialog.locator("img")).toBeVisible();
      expect(await dialog.evaluate((d) => d.scrollWidth <= d.clientWidth)).toBe(
        true,
      );
      await button(dialog, apply).tap();
      expect(await dimensions(download)).toEqual([120, 120]);
      const url = await download.getAttribute("href");
      await button(page, crop).tap();
      await dialog.getByRole("radio", { name: "3:4", exact: true }).tap();
      await page.keyboard.press("Escape");
      await expect(dialog).toHaveCount(0);
      await expect(download).toHaveAttribute("href", url!);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    });
  }
});
