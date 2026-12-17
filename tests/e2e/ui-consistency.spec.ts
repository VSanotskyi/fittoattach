import { offlineCopy } from "../../src/app/_localized/offline-copy";
import { test, expect, type Page } from "@playwright/test";
import {
  destinations,
  localePath,
  supportedLocales,
} from "../../src/app/_localized/locales";
import { dictionaries } from "../../src/app/_localized/dictionaries";

async function checkControls(page: Page) {
  const violations = await page
    .locator(
      'summary:visible,button:visible,[data-slot="button"]:visible,[data-slot="input"]:visible',
    )
    .evaluateAll((controls) =>
      controls.flatMap((el) => {
        const rect = el.getBoundingClientRect();
        if (
          rect.width >= 44 &&
          rect.height >= 44 &&
          rect.left >= 0 &&
          rect.right <= innerWidth + 1 &&
          el.scrollWidth <= el.clientWidth + 1
        )
          return [];
        return [
          {
            label: el.getAttribute("aria-label") ?? el.textContent,
            width: rect.width,
            height: rect.height,
          },
        ];
      }),
    );
  expect(violations).toEqual([]);
  await expect(page.locator("svg:not(.lucide)")).toHaveCount(0);
}

for (const locale of supportedLocales) {
  test(
    "keeps touch controls and keyboard previews accessible in " + locale,
    async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 740 });
      const text = dictionaries[locale].photo;
      await page.goto(localePath(locale));
      const conversions = page.locator("main [data-conversions]");
      await expect(conversions).toBeVisible();
      const pdfLinks = page.locator("main [data-pdf-tools]");
      await expect(pdfLinks).toBeVisible();
      const summary = page.locator("summary");
      const choose = page.getByRole("button", {
        name: text.choose,
        exact: true,
      });
      await expect(choose).toHaveAttribute("data-variant", "default");
      const shortcut = page.getByRole("button", { name: text.strictLimit });
      expect(await shortcut.textContent()).toMatch(/1[.,]9\u00a0(MB|Mo|МБ)/);
      await summary.click();
      await expect(summary.locator("svg.lucide-globe")).toHaveCount(1);
      await expect(
        page.locator('details a[aria-current="page"] svg.lucide-check'),
      ).toHaveCount(1);
      await checkControls(page);
      await summary.press("Escape");
      await page
        .locator("input[type=file]")
        .setInputFiles("tests/fixtures/synthetic.bmp");
      await expect(page.locator("a[download]")).toBeVisible();
      await expect(choose).toHaveAttribute("data-variant", "secondary");
      await expect(conversions).toHaveCount(0);
      await expect(pdfLinks).toHaveCount(0);
      await expect(page.locator("a[download]")).toHaveAttribute(
        "data-variant",
        "default",
      );
      await checkControls(page);
      const before = page.getByRole("button", {
        name: text.openPreview.replace("{photo}", text.before),
      });
      await before.press("Enter");
      const dialog = page.getByRole("dialog", { name: text.before });
      await expect(dialog).toHaveAttribute("data-slot", "dialog-content");
      const close = dialog.getByRole("button", { name: text.closePreview });
      await expect(close).toBeFocused();
      await close.press("Tab");
      await expect(close).toBeFocused();
      await close.press("Escape");
      await expect(before).toBeFocused();
      await page
        .locator("input[type=file]")
        .setInputFiles([
          "tests/fixtures/synthetic.bmp",
          "tests/fixtures/synthetic.bmp",
        ]);
      await expect(page.locator("a[download]")).toHaveCount(2);
      await checkControls(page);
      await page.goto(localePath(locale, "pdf"));
      await checkControls(page);
      await page.goto(localePath(locale, "faq"));
      const offline = offlineCopy[locale];
      const trigger = page.getByRole("button", { name: offline.title });
      await trigger.press("Enter");
      const tools = page.getByRole("dialog", { name: offline.title });
      await expect(
        tools.getByRole("button", { name: offline.download, exact: true }),
      ).toHaveCount(3);
      await expect(
        tools.getByRole("button", { name: offline.close }),
      ).toBeFocused();
      for (const colorScheme of ["light", "dark"] as const) {
        await page.emulateMedia({ colorScheme });
        expect(
          await tools.evaluate(
            (node) => node.scrollWidth <= node.clientWidth + 1,
          ),
        ).toBe(true);
        await checkControls(page);
      }
      await page.keyboard.press("Escape");
      await expect(trigger).toBeFocused();
      await checkControls(page);
    },
  );
}

for (const locale of supportedLocales) {
  test("skips navigation on tools and FAQ in " + locale, async ({ page }) => {
    for (const task of ["images-to-pdf", "faq"] as const) {
      await page.goto(localePath(locale, task));
      const skip = page.locator('a[href="#main-content"]');
      await page.keyboard.press("Tab");
      await expect(skip).toBeFocused();
      await expect(skip).toBeInViewport();
      await page.keyboard.press("Enter");
      await expect(page.locator("main")).toBeFocused();
      await page.keyboard.press("Tab");
      await expect(page.locator("main :focus")).toHaveCount(1);
    }
  });
}

test("file selection has the same priority in every editor", async ({
  page,
}) => {
  test.setTimeout(60000);
  const { PDFDocument } = await import("pdf-lib");
  const pdf = await PDFDocument.create();
  pdf.addPage();
  const documentFile = {
    name: "sample.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await pdf.save()),
  };
  const photo = {
    name: "sample.png",
    mimeType: "image/png",
    buffer: Buffer.from(
      await page.evaluate(() => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d")!;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        return canvas.toDataURL().split(",")[1];
      }),
      "base64",
    ),
  };
  await page.setViewportSize({ width: 320, height: 740 });
  for (const task of destinations) {
    if (task === "faq") continue;
    const path = localePath("en", task);
    await page.goto(path);
    const title = page.getByRole("heading", { level: 1 });
    const intro = page.locator("main h1 + p");
    await expect(intro, path).toBeVisible();
    const fontSize = await title.evaluate(
      (el) => getComputedStyle(el).fontSize,
    );
    const picker = page.locator("main [data-file-picker]");
    await expect(picker, path).toHaveAttribute("data-variant", "default");
    await expect(picker, path).toHaveAttribute("data-size", "touch");
    const opened = page.waitForEvent("filechooser");
    await picker.click();
    const chooser = await opened;
    await chooser.setFiles(
      task === "pdf" ||
        task === "compress-pdf" ||
        task === "organize-pdf" ||
        task === "merge-pdf" ||
        task === "split-pdf" ||
        task === "sign-pdf"
        ? documentFile
        : photo,
    );
    await expect(picker, path).toHaveAttribute("data-variant", "secondary");
    await expect(intro, path).toBeHidden();
    await expect(page.locator("main [data-pdf-example]"), path).toHaveCount(0);
    await expect(title, path).toHaveCSS("font-size", fontSize);
    await expect(title, path).toBeVisible();
    if (task === "ocr") {
      await expect(
        page.getByRole("combobox", { name: "Text language" }),
      ).toBeVisible();
      await expect(
        page.getByRole("button", { name: "Extract text", exact: true }),
      ).toHaveAttribute("data-variant", "default");
      await checkControls(page);
      const mode = page.getByRole("combobox", { name: "PDF text" });
      await expect(mode).toHaveCount(0);
      await page.locator("main input[type=file]").setInputFiles(documentFile);
      await expect(mode).toHaveText("Automatic");
      await checkControls(page);
    }
  }
});
