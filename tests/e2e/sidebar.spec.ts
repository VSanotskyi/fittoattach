import { expect, test } from "@playwright/test";
import { navigationCopy } from "../../src/app/_localized/navigation-copy";
import { localePath, supportedLocales } from "../../src/app/_localized/locales";
import { imagesCopy } from "../../src/app/_localized/images-copy";

for (const locale of supportedLocales) {
  test(
    "opens the shadcn mobile sheet and collapses the desktop sidebar in " +
      locale,
    async ({ page }) => {
      const t = navigationCopy[locale];
      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto(localePath(locale));
      const menu = page.getByRole("button", { name: t.menu, exact: true });
      const sheet = page.getByRole("dialog", { name: t.menu });
      await menu.click();
      await expect(sheet).toBeVisible();
      await expect(sheet.getByRole("link")).toHaveCount(15);
      await expect(
        sheet.getByRole("link", { name: t.metadata, exact: true }),
      ).toHaveAttribute("href", localePath(locale, "remove-exif"));
      await expect(
        sheet.locator('a[href="' + localePath(locale, "blur-photo") + '"]'),
      ).toBeVisible();
      await expect(
        sheet.locator(
          'a[href="' + localePath(locale, "watermark-photo") + '"]',
        ),
      ).toBeVisible();
      expect(
        await sheet
          .locator("a span")
          .evaluateAll((nodes) =>
            nodes.every(
              (n) => n.scrollWidth <= n.clientWidth + 1 && n.clientHeight <= 24,
            ),
          ),
      ).toBe(true);
      await expect(
        sheet.getByRole("link", { name: t.photos, exact: true }),
      ).toHaveAttribute("aria-current", "page");
      await expect(
        sheet.getByRole("link", { name: imagesCopy[locale].menu }),
      ).toHaveAttribute("href", localePath(locale, "images-to-pdf"));
      expect(
        await sheet.evaluate((el) => el.scrollWidth <= el.clientWidth),
      ).toBe(true);
      await page.keyboard.press("Escape");
      await expect(menu).toBeFocused();
      await menu.click();
      await sheet.getByRole("button", { name: t.closeMenu }).click();
      await expect(sheet).toHaveCount(0);
      await menu.click();
      await page.setViewportSize({ width: 1280, height: 780 });
      await expect(sheet).toHaveCount(0);
      const sidebar = page.locator("#desktop-sidebar");
      const link = sidebar.getByRole("link", { name: t.photos, exact: true });
      await expect(sidebar).toBeVisible();
      await expect(menu).toBeHidden();
      const expanded = (await sidebar.boundingBox())!;
      await sidebar.getByRole("button", { name: t.collapse }).click();
      await expect(link).toHaveAttribute("title", t.photos);
      await expect(link.locator("span")).toHaveCSS("opacity", "0");
      expect((await sidebar.boundingBox())!.width).toBeLessThan(expanded.width);
      expect((await link.boundingBox())!.width).toBeGreaterThanOrEqual(44);
      await page.reload();
      await sidebar.getByRole("button", { name: t.expand }).click();
      await expect(link.locator("span")).toHaveCSS("opacity", "1");
      await page.setViewportSize({ width: 390, height: 740 });
      await menu.click();
      await sheet.getByRole("link", { name: t.pdfImages, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(localePath(locale, "pdf") + "$"));
    },
  );
}
test("mobile navigation preserves a locally converted document", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto("/images-to-pdf/");
  await page
    .locator("input[type=file]")
    .setInputFiles("tests/fixtures/synthetic.bmp");
  const link = page.locator("a[download]");
  await expect(link).toBeVisible();
  const url = await link.getAttribute("href");
  await page.getByRole("button", { name: navigationCopy.en.menu }).click();
  const popup = page.waitForEvent("popup");
  await page
    .getByRole("dialog")
    .getByRole("link", { name: navigationCopy.en.photos, exact: true })
    .click();
  const tab = await popup;
  await expect(tab.locator("input[type=file]")).toHaveCount(1);
  await tab.close();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(link).toHaveAttribute("href", url!);
});

test("sidebar works when storage is blocked and closes on backdrop tap", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("Blocked", "SecurityError");
      },
    }),
  );
  await page.setViewportSize({ width: 1024, height: 720 });
  await page.goto("/de/");
  const t = navigationCopy.de;
  await page.getByRole("button", { name: t.collapse }).click();
  await expect(page.getByRole("button", { name: t.expand })).toHaveAttribute(
    "aria-expanded",
    "false",
  );
  await page.setViewportSize({ width: 320, height: 700 });
  const menu = page.getByRole("button", { name: t.menu });
  await menu.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.mouse.click(310, 350);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(menu).toBeFocused();
  await page.setViewportSize({ width: 1024, height: 720 });
  await page.getByRole("button", { name: t.expand }).click();
  await expect(page.getByRole("button", { name: t.collapse })).toHaveAttribute(
    "aria-expanded",
    "true",
  );
});

test("the saved desktop layout is visible before the React bundles load", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/uk/");
  const sidebar = page.locator("#desktop-sidebar");
  const t = navigationCopy.uk;
  const layout = () =>
    sidebar.evaluate((el) => ({
      width: el.getBoundingClientRect().width,
      padding: getComputedStyle(document.body).paddingInlineStart,
      label: getComputedStyle(el.querySelector("a span")!).opacity,
      icons: Array.from(
        el.querySelectorAll("button svg"),
        (svg) => getComputedStyle(svg).display,
      ),
    }));
  const expanded = await layout();
  await sidebar.getByRole("button", { name: t.collapse }).click();
  await expect(sidebar).toHaveCSS("width", "72px");
  // Layout width rounds to 72px before the animated body padding settles.
  await expect(page.locator("body")).toHaveCSS("padding-inline-start", "72px");
  const collapsed = await layout();
  expect(collapsed.width).toBeLessThan(expanded.width);

  // Delay hydration so waiting for the final button label can't hide a layout shift.
  const bundles = "**/_next/static/**/*.js";
  let resume!: () => void;
  const ready = new Promise<void>((resolve) => {
    resume = resolve;
  });
  await page.route(bundles, async (route) => {
    await ready;
    await route.continue();
  });
  try {
    await page.reload({ waitUntil: "commit" });
    await expect(sidebar).toHaveCSS("position", "fixed");
    expect(await layout()).toEqual(collapsed);
  } finally {
    resume();
  }
  await expect(sidebar.getByRole("button", { name: t.expand })).toBeVisible();
  expect(await layout()).toEqual(collapsed);
  await sidebar.getByRole("button", { name: t.expand }).click();
  await expect.poll(layout).toEqual(expanded);
});

for (const reducedMotion of ["reduce", "no-preference"] as const) {
  test(`desktop, sheet and language menu respect motion preference: ${reducedMotion}`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion });
    await page.setViewportSize({ width: 1280, height: 780 });
    await page.goto("/");
    const sidebar = page.locator("#desktop-sidebar");
    await page.evaluate(() => {
      const record = (name: string) =>
        (document.body.dataset.motionLog += " " + name);
      document.body.dataset.motionLog = "";
      document.addEventListener("animationstart", (e) =>
        record(e.animationName),
      );
      document.body.addEventListener("transitionrun", (e) => {
        if (e.target === document.body) record(e.propertyName);
      });
    });
    await sidebar
      .getByRole("button", { name: navigationCopy.en.collapse })
      .click();
    await expect(sidebar).toHaveCSS("width", "72px");
    await expect(page.locator("body")).toHaveCSS(
      "padding-inline-start",
      "72px",
    );
    await page.locator("header summary").click();
    await expect(page.locator("header details ul")).toBeVisible();
    if (reducedMotion === "no-preference")
      await expect(page.locator("body")).toHaveAttribute(
        "data-motion-log",
        /language-enter/,
      );
    await page.keyboard.press("Escape");
    await page.setViewportSize({ width: 375, height: 720 });
    const menu = page.getByRole("button", { name: navigationCopy.en.menu });
    await menu.click();
    const sheet = page.getByRole("dialog");
    await expect(sheet).toBeVisible();
    if (reducedMotion === "no-preference")
      await expect(page.locator("body")).toHaveAttribute(
        "data-motion-log",
        /sidebar-enter/,
      );
    await sheet
      .getByRole("button", { name: navigationCopy.en.closeMenu })
      .click();
    await expect(sheet).toHaveCount(0);
    await expect(menu).toBeFocused();
    const log = await page.locator("body").getAttribute("data-motion-log");
    if (reducedMotion === "reduce") expect(log).toBe("");
    else
      for (const name of [
        "--sidebar-width",
        "language-enter",
        "sidebar-enter",
        "sidebar-exit",
        "backdrop-enter",
        "backdrop-exit",
      ])
        expect(log).toContain(name);
  });
}

for (const path of [
  "/compress-pdf/",
  "/images-to-pdf/",
  "/resize-image/",
  "/",
]) {
  test(
    "keeps desktop content stationary while using selects on " + path,
    async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 850 });
      await page.goto(path);
      const picker = page.locator("input[type=file]").first();
      if (path === "/compress-pdf/")
        await picker.setInputFiles("tests/fixtures/password-protected.pdf");
      if (path === "/images-to-pdf/")
        await picker.setInputFiles("tests/fixtures/synthetic.bmp");
      const sidebar = page.locator("#desktop-sidebar");
      const trigger = page
        .locator("main [data-slot=select-trigger]:visible")
        .first();
      await expect(trigger).toBeVisible();
      const geometry = () =>
        page.evaluate(() =>
          ["header", "main"].map(
            (selector) =>
              document.querySelector(selector)!.getBoundingClientRect().left,
          ),
        );
      for (const width of [256, 72]) {
        if (width === 72) await sidebar.getByRole("button").click();
        await expect(sidebar).toHaveCSS("width", width + "px");
        const initial = await geometry();
        for (const close of ["escape", "choose"]) {
          await trigger.click();
          await expect(page.locator("body")).toHaveAttribute(
            "data-scroll-locked",
            /\d+/,
          );
          expect(await geometry()).toEqual(initial);
          if (close === "escape") await page.keyboard.press("Escape");
          else await page.getByRole("option").last().click();
          await expect(page.locator("body")).not.toHaveAttribute(
            "data-scroll-locked",
            /\d+/,
          );
          expect(await geometry()).toEqual(initial);
        }
      }
    },
  );
}
