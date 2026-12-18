import { dictionaries } from "../../src/app/_localized/dictionaries";
import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { unzipSync } from "fflate";
import { pdfLabels } from "../../src/app/_localized/pdf-labels";
import { supportedLocales, localePath } from "../../src/app/_localized/locales";

// Minimal vector document with alternating red and blue landscape pages.
function sample(count = 2) {
  const pages = Array.from({ length: count }, (_, i) => 3 + i * 2);
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    `<< /Type /Pages /Count ${count} /Kids [${pages.map((id) => id + " 0 R").join(" ")}] >>`,
    ...pages.flatMap((id, i) => {
      const stream = (i % 2 ? "0 0 1" : "1 0 0") + " rg 0 0 200 100 re f\n";
      return [
        `<< /Type /Page /Parent 2 0 R /Resources << >> /MediaBox [0 0 200 100] /Contents ${id + 1} 0 R >>`,
        `<< /Length ${stream.length} >>\nstream\n${stream}endstream`,
      ];
    }),
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = objects.map((obj, i) => {
    const start = pdf.length;
    pdf += `${i + 1} 0 obj\n${obj}\nendobj\n`;
    return String(start).padStart(10, "0") + " 00000 n \n";
  });
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.join("")}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${pdf.length}\n%%EOF`;
  return {
    name: "private-document.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(pdf),
  };
}

async function openPicker(page: Page) {
  await expect(page.getByRole("dialog")).toHaveCount(0);
  return page.locator('main input[accept*="application/pdf"]');
}

test("imports selected pages locally, edits a page and archives the latest PNG files", async ({
  page,
}) => {
  const requests: string[] = [];
  page.on("request", (r) => {
    if (r.url().startsWith("http")) requests.push(r.method() + " " + r.url());
  });
  await page.goto("/pdf/");
  expect(requests.some((url) => url.includes("/pdfjs/"))).toBe(false);
  await (await openPicker(page)).setInputFiles(sample(3));
  const dialog = page.getByRole("dialog");
  await page.getByRole("button", { name: "Page 2", exact: true }).click();
  await page.getByRole("radio", { name: "PNG" }).click();
  await page.getByRole("button", { name: "Import (2)" }).click();
  const links = page.locator("a[download]");
  await expect(links).toHaveCount(2);
  await page.getByRole("button", { name: "Edit", exact: true }).first().click();
  await dialog.getByRole("button", { name: "Rotate 90°" }).click();
  await dialog.getByRole("button", { name: "Apply", exact: true }).click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Save ZIP" }).click();
  const zip = unzipSync(await readFile(await (await download).path()));
  expect(Object.keys(zip)).toEqual(["page-001.png", "page-003.png"]);
  for (const [name, bytes] of Object.entries(zip)) {
    expect(bytes.byteLength).toBeLessThanOrEqual(2_000_000);
    const data = Buffer.from(bytes);
    expect(data.toString("ascii", 1, 4)).toBe("PNG");
    expect(data.readUInt32BE(16)).toBe(name === "page-001.png" ? 1024 : 2048);
  }
  expect(
    requests.every(
      (r) =>
        r.startsWith("GET http://127.0.0.1:4173/") &&
        !r.includes("private-document"),
    ),
  ).toBe(true);
});

for (const locale of supportedLocales) {
  test(
    "PDF mobile selection and JPEG download in " + locale,
    async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto(localePath(locale, "pdf"));
      const t = pdfLabels[locale];
      const input = await openPicker(page);
      await input.setInputFiles(sample(5));
      const picker = page.locator("main");
      await picker
        .getByRole("button", { name: t.page + " 5", exact: true })
        .click();
      await picker.getByRole("button", { name: t.none, exact: true }).click();
      await picker
        .getByRole("button", { name: t.page + " 2", exact: true })
        .click();
      expect(
        await picker.locator("button[aria-pressed]").evaluateAll((items) => {
          const boxes = items.map((item) => item.getBoundingClientRect());
          return boxes.every(
            (box, index) => index < 2 || box.top >= boxes[index - 2].bottom,
          );
        }),
      ).toBe(true);
      expect(
        await picker.evaluate((el) => el.scrollWidth <= el.clientWidth),
      ).toBe(true);
      const photo = dictionaries[locale].photo;
      await picker
        .getByRole("button", {
          name: photo.openPreview.replace("{photo}", t.page + " 2"),
          exact: true,
        })
        .click();
      const preview = page.getByRole("dialog");
      await expect(
        preview.getByRole("button", { name: t.zoomIn, exact: true }),
      ).toBeEnabled();
      expect(
        await preview.evaluate((el) => el.scrollWidth <= el.clientWidth),
      ).toBe(true);
      await preview
        .getByRole("button", { name: photo.closePreview, exact: true })
        .click();
      await picker.getByRole("button", { name: t.apply + " (1)" }).click();
      const link = page.locator('a[download="page-002.jpg"]');
      await expect(link).toBeVisible();
      await expect(page.locator("main h1")).toHaveText(/PDF.*JPG.*PNG/);
      await expect(
        page.locator("main ol, main figure, main details, main section"),
      ).toHaveCount(0);
      await expect(
        page.locator(`main a[href="${localePath(locale, "faq")}#pdf"]`),
      ).toBeVisible();
      expect(
        await link.evaluate(async (a) => {
          const blob = await (
            await fetch((a as HTMLAnchorElement).href)
          ).blob();
          const bitmap = await createImageBitmap(blob);
          const c = document.createElement("canvas").getContext("2d")!;
          c.drawImage(bitmap, 0, 0);
          return (
            blob.type === "image/jpeg" &&
            blob.size <= 2_000_000 &&
            c.getImageData(0, 0, 1, 1).data[2] > 245
          );
        }),
      ).toBe(true);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    },
  );
}
test("rejects invalid PDF and keeps existing result on cancel", async ({
  page,
}) => {
  await page.goto("/pdf/");
  await (await openPicker(page)).setInputFiles(sample(1));
  await page.getByRole("button", { name: "Import (1)" }).click();
  const link = page.locator("a[download]");
  await expect(link).toBeVisible();
  const url = await link.getAttribute("href");
  const input = await openPicker(page);
  await input.setInputFiles({ ...sample(), buffer: Buffer.from("invalid") });
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    pdfLabels.en.invalid,
  );
  await input.setInputFiles(sample(21));
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("button", { name: "Page 21", exact: true }).click();
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(link).toHaveAttribute("href", url!);
  const popup = page.waitForEvent("popup");
  await page.locator('header nav > a[href="/"]').click();
  const photos = await popup;
  await expect(photos.locator("input[multiple]")).toHaveCount(1);
  await expect(link).toHaveAttribute("href", url!);
});

test("follows the FAQ to crop a PDF page and save a square JPEG", async ({
  page,
}) => {
  await page.goto("/faq/#pdf");
  await page.locator("#pdf h2 a").click();
  const dialog = page.getByRole("dialog");
  const input = await openPicker(page);
  await input.setInputFiles(sample(1));
  await page.getByRole("button", { name: "Import (1)" }).click();
  const result = page.locator('a[download="page-001.jpg"]');
  await expect(result).toBeVisible();
  const original = await result.getAttribute("href");
  await page.getByRole("button", { name: "Edit", exact: true }).click();
  await dialog.getByRole("radio", { name: "1:1", exact: true }).click();
  await dialog.getByRole("button", { name: "Apply", exact: true }).click();
  await expect(result).toBeVisible();
  await expect(result).not.toHaveAttribute("href", original!);
  const output = await result.evaluate(async (a) => {
    const blob = await (await fetch((a as HTMLAnchorElement).href)).blob();
    const image = await createImageBitmap(blob);
    const size = [image.width, image.height];
    image.close();
    return { type: blob.type, size };
  });
  expect(output).toEqual({ type: "image/jpeg", size: [1024, 1024] });
});

test("rejects a PDF one byte above the 32 MiB limit before loading PDF.js", async ({
  page,
}) => {
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url()));
  await page.goto("/pdf/");
  const input = await openPicker(page);
  await input.evaluate((el) => {
    const data = new DataTransfer();
    data.items.add(
      new File([new Uint8Array(32 * 1024 * 1024 + 1)], "large.pdf", {
        type: "application/pdf",
      }),
    );
    (el as HTMLInputElement).files = data.files;
    el.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    pdfLabels.en.large,
  );
  expect(requests.some((url) => url.includes("/pdfjs/"))).toBe(false);
  await input.setInputFiles(sample(1));
  await expect(page.getByRole("button", { name: "Import (1)" })).toBeEnabled();
});

test("rejects a password-protected document and allows a valid retry", async ({
  page,
}) => {
  await page.goto("/pdf/");
  const picker = await openPicker(page);
  await picker.setInputFiles("tests/fixtures/password-protected.pdf");
  const alert = page.getByRole("main").getByRole("alert");
  await expect(alert).toContainText(pdfLabels.en.locked);
  await expect(page.locator("a[download]")).toHaveCount(0);
  await picker.setInputFiles(sample(1));
  await expect(page.getByRole("button", { name: "Import (1)" })).toBeEnabled();
  await expect(alert).toHaveCount(0);
});

test("retains individual page downloads and retries after a ZIP read fails", async ({
  page,
}) => {
  await page.goto("/pdf/");
  await (await openPicker(page)).setInputFiles(sample(2));
  await page.getByRole("button", { name: "Import (2)" }).click();
  const save = page.getByRole("button", { name: pdfLabels.en.zip });
  await expect(save).toBeEnabled();
  await page.evaluate(() => {
    const read = Blob.prototype.arrayBuffer;
    Blob.prototype.arrayBuffer = function () {
      if (this.type !== "image/jpeg") return read.call(this);
      Blob.prototype.arrayBuffer = read;
      return Promise.reject(new Error("Simulated read failure"));
    };
  });
  await save.click();
  const alert = page.getByRole("main").getByRole("alert");
  await expect(alert).toContainText(pdfLabels.en.zipError);
  const links = page.locator("a[download]");
  await expect(links).toHaveCount(2);
  const first = page.waitForEvent("download");
  await links.first().click();
  expect((await first).suggestedFilename()).toBe("page-001.jpg");
  const retry = page.waitForEvent("download");
  await save.click();
  expect((await retry).suggestedFilename()).toBe("fit-to-attach.zip");
  await expect(alert).toHaveCount(0);
});

test.describe("full-screen PDF reading", () => {
  test.use({ viewport: { width: 375, height: 667 }, hasTouch: true });
  test("pinches and pans an unselected page without changing the document or format", async ({
    page,
  }) => {
    await page.goto("/pdf/");
    await (await openPicker(page)).setInputFiles(sample(2));
    const toggle = page.getByRole("button", { name: "Page 2", exact: true });
    await toggle.tap();
    await page.getByRole("radio", { name: "PNG" }).tap();
    const trigger = page.getByRole("button", { name: "Open preview: Page 2" });
    await trigger.tap();
    const dialog = page.getByRole("dialog", { name: "Page 2" });
    await expect(dialog).toBeVisible();
    expect(await dialog.boundingBox()).toMatchObject({
      x: 0,
      y: 0,
      width: 375,
      height: 667,
    });
    const image = dialog.getByRole("img");
    await expect(image).toHaveJSProperty("naturalWidth", 2048);
    const src = await image.getAttribute("src");
    const session = await page.context().newCDPSession(page);
    async function touch(
      type: "touchStart" | "touchMove" | "touchEnd",
      ...xs: number[]
    ) {
      await session.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: xs.map((x, id) => ({ x, y: 320, id })),
      });
    }
    await touch("touchStart", 140, 240);
    await touch("touchMove", 90, 290);
    await touch("touchEnd");
    await expect(dialog.locator("output")).toHaveText("200%");
    const zoomed = await image.boundingBox();
    expect(zoomed!.width).toBeCloseTo(750);
    await touch("touchStart", 200);
    await touch("touchMove", 120);
    await touch("touchEnd");
    await expect
      .poll(async () => (await image.boundingBox())!.x)
      .toBeLessThan(zoomed!.x - 50);
    await dialog.getByRole("button", { name: "Fit page" }).tap();
    await expect(dialog.locator("output")).toHaveText("100%");
    await dialog.getByRole("button", { name: "Close preview" }).tap();
    await expect(trigger).toBeFocused();
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await expect(page.getByRole("radio", { name: "PNG" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await expect(
      page.getByRole("button", { name: "Import (1)" }),
    ).toBeEnabled();
    await expect
      .poll(() =>
        page.evaluate(
          async (url) =>
            fetch(url).then(
              () => true,
              () => false,
            ),
          src!,
        ),
      )
      .toBe(false);
  });

  test("shows the actual converted files for a single page and a batch", async ({
    page,
  }) => {
    await page.goto("/pdf/");
    for (const count of [1, 2]) {
      await (await openPicker(page)).setInputFiles(sample(count));
      await page.getByRole("button", { name: "Import (" + count + ")" }).tap();
      const link = page.locator('a[download="page-001.jpg"]');
      await expect(link).toBeVisible();
      const url = await link.getAttribute("href");
      await page
        .getByRole("button", {
          name:
            "Open preview: " + (count === 1 ? "Ready JPEG" : "page-001.jpg"),
        })
        .tap();
      const dialog = page.getByRole("dialog");
      await expect(dialog.getByRole("img")).toHaveAttribute("src", url!);
      await dialog.getByRole("button", { name: "Zoom in" }).tap();
      await expect(dialog.locator("output")).toHaveText("150%");
      await dialog.getByRole("button", { name: "Zoom out" }).tap();
      await expect(dialog.locator("output")).toHaveText("100%");
      await page.keyboard.press("Escape");
      await expect(link).toBeVisible();
      expect(
        await page.evaluate(async (src) => (await fetch(src)).ok, url!),
      ).toBe(true);
    }
  });
});
test("shows selected output filenames for PDF pages", async ({ page }) => {
  await page.goto("/pdf/");
  await (await openPicker(page)).setInputFiles(sample(2));
  await page.getByRole("button", { name: "Import (2)" }).click();
  await expect(page.getByText("page-001.jpg", { exact: true })).toBeVisible();
  await expect(page.getByText("page-002.jpg", { exact: true })).toBeVisible();
  await expect(page.locator('a[download="page-001.jpg"]')).toBeVisible();
  const format = page.getByRole("combobox", { name: "Output format" });
  await format.click();
  await page.getByRole("option", { name: "WebP" }).click();
  await expect(page.getByText("page-001.webp", { exact: true })).toBeVisible();
  await expect(page.getByText("page-002.webp", { exact: true })).toBeVisible();
  await expect(page.locator('a[download="page-001.webp"]')).toBeVisible();
  await format.click();
  await page.getByRole("option", { name: "PNG" }).click();
  await expect(page.getByText("page-001.png", { exact: true })).toBeVisible();
  await expect(page.locator('a[download="page-001.png"]')).toBeVisible();
});
