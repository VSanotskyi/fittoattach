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
  await page.getByRole("button", { name: "PDF → JPG / PNG" }).click();
  return page.getByRole("dialog").locator("input[type=file]");
}

test("imports selected pages locally, edits a page and archives the latest PNG files", async ({
  page,
}) => {
  const requests: string[] = [];
  page.on("request", (r) => {
    if (r.url().startsWith("http")) requests.push(r.method() + " " + r.url());
  });
  await page.goto("/");
  expect(requests.some((url) => url.includes("/pdfjs/"))).toBe(false);
  await (await openPicker(page)).setInputFiles(sample(3));
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Page 2" }).click();
  await dialog.getByRole("radio", { name: "PNG" }).click();
  await dialog.getByRole("button", { name: "Import (2)" }).click();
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
      await page.goto(localePath(locale));
      const t = pdfLabels[locale];
      const input = await openPicker(page);
      await input.setInputFiles(sample(5));
      const dialog = page.getByRole("dialog");
      await dialog.getByRole("button", { name: t.page + " 5" }).click();
      await dialog.getByRole("button", { name: t.none, exact: true }).click();
      await dialog.getByRole("button", { name: t.page + " 2" }).click();
      expect(
        await dialog.locator("button[aria-pressed]").evaluateAll((items) => {
          const boxes = items.map((item) => item.getBoundingClientRect());
          return boxes.every(
            (box, index) => index < 2 || box.top >= boxes[index - 2].bottom,
          );
        }),
      ).toBe(true);
      expect(
        await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
      ).toBe(true);
      await dialog.getByRole("button", { name: t.apply + " (1)" }).click();
      const link = page.locator('a[download="page-002.jpg"]');
      await expect(link).toBeVisible();
      await expect(page.locator("main h1")).toHaveText("PDF → JPG / PNG");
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
  await page.goto("/");
  await (await openPicker(page)).setInputFiles(sample(1));
  await page.getByRole("button", { name: "Import (1)" }).click();
  const link = page.locator("a[download]");
  await expect(link).toBeVisible();
  const url = await link.getAttribute("href");
  const input = await openPicker(page);
  await input.setInputFiles({ ...sample(), buffer: Buffer.from("invalid") });
  await expect(page.getByRole("alert")).toContainText(pdfLabels.en.invalid);
  await input.setInputFiles(sample(21));
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("button", { name: "Page 21" }).click();
  await page.keyboard.press("Escape");
  await expect(link).toHaveAttribute("href", url!);
});
