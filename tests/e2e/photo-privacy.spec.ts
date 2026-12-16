import { test, expect } from "@playwright/test";
import { localePath, supportedLocales } from "../../src/app/_localized/locales";
import { privacyCopy } from "../../src/app/_localized/privacy-copy";
import { verifiedPng } from "../../src/lib/image-processing/photo-privacy";

for (const locale of supportedLocales)
  test(
    "removes EXIF locally and keeps orientation in " + locale,
    async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 680 });
      await page.goto(localePath(locale, "remove-exif"));
      const copy = privacyCopy[locale];
      const main = page.locator("main");
      const network: string[] = [];
      page.on("request", (r) => {
        if (
          r.url().startsWith("http") &&
          (r.method() !== "GET" ||
            r.url().includes("/ai/") ||
            r.url().includes("private-camera"))
        )
          network.push(r.url());
      });
      const jpeg = Buffer.from(
        await page.evaluate(() => {
          const c = document.createElement("canvas");
          c.width = 80;
          c.height = 40;
          const ctx = c.getContext("2d")!;
          ctx.fillStyle = "red";
          ctx.fillRect(0, 0, 40, 40);
          return c.toDataURL("image/jpeg").split(",")[1];
        }),
        "base64",
      );
      // TIFF IFD0 with orientation 6 and a GPS IFD pointer. No real location data.
      const exif = Buffer.from(
        "45786966000049492a0008000000020012010300010000000600000025880400010000002600000000000000000000000000",
        "hex",
      );
      const tagged = Buffer.concat([
        jpeg.subarray(0, 2),
        Buffer.from([255, 225, 0, exif.length + 2]),
        exif,
        jpeg.subarray(2),
      ]);
      const input = main.locator("input");
      await input.setInputFiles({
        name: "private-camera.jpg",
        mimeType: "image/jpeg",
        buffer: tagged,
      });
      await expect(main.getByRole("status")).toHaveText(copy.gps);
      await main.getByRole("button", { name: copy.menu, exact: true }).click();
      await expect(main.getByRole("status")).toHaveText(copy.done);
      const link = main.locator("a[download]");
      await expect(link).toHaveAttribute("download", "photo.png");
      const data = await link.evaluate(async (el) => {
        const blob = await (await fetch((el as HTMLAnchorElement).href)).blob();
        const bitmap = await createImageBitmap(blob);
        const ctx = document.createElement("canvas").getContext("2d")!;
        ctx.drawImage(bitmap, 0, 0);
        return {
          bytes: [...new Uint8Array(await blob.arrayBuffer())],
          top: ctx.getImageData(20, 10, 1, 1).data[0],
          bottom: ctx.getImageData(20, 70, 1, 1).data[0],
        };
      });
      expect(verifiedPng(Uint8Array.from(data.bytes), 40, 80)).toBe(true);
      expect(data.top).toBeGreaterThan(220);
      expect(data.bottom).toBeLessThan(30);
      expect(
        await main.evaluate(
          (el) =>
            document.documentElement.scrollWidth <= innerWidth &&
            [...el.querySelectorAll("button,a")].every(
              (n) => n.scrollWidth <= n.clientWidth + 1,
            ),
        ),
      ).toBe(true);
      await input.setInputFiles({
        name: "copy.png",
        mimeType: "image/png",
        buffer: Buffer.from(data.bytes),
      });
      await expect(main.getByRole("status")).toHaveText(copy.none);
      expect(network).toEqual([]);
    },
  );
for (const mimeType of ["image/webp", "image/png"])
  test("retains alpha in " + mimeType, async ({ page }) => {
    await page.goto("/remove-exif/");
    const buffer = Buffer.from(
      await page.evaluate((type) => {
        const c = document.createElement("canvas");
        c.width = 20;
        c.height = 30;
        const ctx = c.getContext("2d")!;
        ctx.fillRect(0, 0, 4, 4);
        return c.toDataURL(type).split(",")[1];
      }, mimeType),
      "base64",
    );
    const main = page.locator("main");
    await main.locator("input").setInputFiles({
      name: "transparent." + mimeType.split("/")[1],
      mimeType,
      buffer,
    });
    await main
      .getByRole("button", { name: privacyCopy.en.menu, exact: true })
      .click();
    await expect(main.getByRole("status")).toHaveText(privacyCopy.en.done);
    const img = main.locator("img");
    expect(
      await img.evaluate(async (el: HTMLImageElement) => {
        await el.decode();
        const ctx = document.createElement("canvas").getContext("2d")!;
        ctx.drawImage(el, 0, 0);
        return [
          ctx.getImageData(1, 1, 1, 1).data[3],
          ctx.getImageData(12, 12, 1, 1).data[3],
        ];
      }),
    ).toEqual([255, 0]);
  });

test("keeps the verified download after an invalid replacement and clears it on reset", async ({
  page,
}) => {
  await page.goto("/remove-exif/");
  const main = page.locator("main");
  const input = main.locator("input");
  const buffer = Buffer.from(
    await page.evaluate(
      () => document.createElement("canvas").toDataURL().split(",")[1],
    ),
    "base64",
  );
  const file = { buffer, mimeType: "image/png", name: "personal.png" };
  await input.setInputFiles(file);
  await main
    .getByRole("button", { name: privacyCopy.en.menu, exact: true })
    .click();
  const link = main.locator("a[download]");
  await expect(link).toBeVisible();
  const url = await link.getAttribute("href");
  await input.setInputFiles({
    ...file,
    buffer: Buffer.concat([buffer.subarray(0, 33), buffer.subarray(-12)]),
  });
  await expect(main.getByRole("alert")).toBeVisible();
  await expect(link).toHaveAttribute("href", url!);
  const download = page.waitForEvent("download");
  await link.click();
  const saved = await download;
  expect(saved.suggestedFilename()).toBe("photo.png");
  expect(await saved.failure()).toBeNull();
  await main.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(link).toHaveCount(0);
  await expect(main.locator("img")).toHaveCount(0);
  await expect(main.getByRole("alert")).toHaveCount(0);
  await input.setInputFiles(file);
  await expect(main.getByRole("status")).toHaveText(privacyCopy.en.none);
});
