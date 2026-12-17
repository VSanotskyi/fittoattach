import { expect, test, type Page } from "@playwright/test";
import { PDFDocument } from "pdf-lib";
import { localePath, supportedLocales } from "../../src/app/_localized/locales";
import { offlineCopy } from "../../src/app/_localized/offline-copy";

const copy = offlineCopy.en;

async function open(page: Page) {
  await page.getByRole("button", { name: copy.title }).click();
  const panel = page.getByRole("dialog", { name: copy.title });
  await expect(
    panel.getByRole("group", { name: /Photo and PDF/ }),
  ).toBeVisible();
  return panel;
}

async function contents(page: Page) {
  return page.evaluate(async () => {
    const name = (await caches.keys()).find((key) =>
      key.startsWith("fit-to-attach-offline-"),
    )!;
    return (await (await caches.open(name)).keys())
      .map((request) => request.url)
      .sort();
  });
}

test("exports localized install manifests and PNG app icons", async ({
  page,
  request,
}) => {
  for (const locale of supportedLocales) {
    const path = "/app-assets/" + locale + ".webmanifest";
    await page.goto(localePath(locale, "faq"));
    await expect(page.locator('link[rel="manifest"]')).toHaveAttribute(
      "href",
      path,
    );
    const manifest = await (await request.get(path)).json();
    expect(manifest).toMatchObject({
      id: "/",
      name: "Fit to Attach",
      lang: locale,
      scope: "/",
      start_url: localePath(locale),
      display: "standalone",
    });
    expect(manifest.icons.map((icon: { sizes: string }) => icon.sizes)).toEqual(
      ["180x180", "192x192", "512x512"],
    );
  }
  for (const size of [180, 192, 512]) {
    const png = await (
      await request.get("/app-assets/icon-" + size + ".png")
    ).body();
    expect(png.toString("ascii", 1, 4)).toBe("PNG");
    expect(png.readUInt32BE(16)).toBe(size);
    expect(png.readUInt32BE(20)).toBe(size);
  }
});

test("saves selected tools, reopens offline and keeps user files out of the cache", async ({
  page,
  context,
}) => {
  test.setTimeout(120_000);
  await page.goto("/");
  expect(
    await page.evaluate(
      async () => (await navigator.serviceWorker.getRegistrations()).length,
    ),
  ).toBe(0);
  await page.evaluate(() => caches.open("other-app").then(() => undefined));
  const panel = await open(page);
  const save = (name: RegExp) =>
    panel
      .getByRole("group", { name })
      .getByRole("button", { name: copy.download });
  expect(await contents(page)).toEqual([]);
  await save(/Photo and PDF/).click();
  await expect(panel.getByText(copy.ready)).toBeVisible({ timeout: 45_000 });
  const core = await contents(page);
  expect(
    core.some(
      (url) =>
        url.includes("/ai/") || url.endsWith(".gz") || url.endsWith(".wasm.js"),
    ),
  ).toBe(false);
  await panel.getByRole("combobox", { name: "Text language" }).click();
  await page.getByRole("option", { name: "Українська" }).click();
  await save(/Extract text/).click();
  await expect(panel.getByText(copy.ready)).toHaveCount(2, { timeout: 20000 });
  const languages = await contents(page);
  expect(
    languages
      .filter((url) => url.endsWith(".gz"))
      .map((url) => new URL(url).pathname),
  ).toEqual(["/ocr/eng.traineddata.gz", "/ocr/ukr.traineddata.gz"]);
  expect(languages.some((url) => url.includes("/ai/"))).toBe(false);
  await save(/Remove background/).click();
  await expect(panel.getByText(copy.ready)).toHaveCount(3, { timeout: 20000 });
  const before = await contents(page);
  await context.setOffline(true);
  await page.reload();
  await page
    .locator("main input[type=file]")
    .setInputFiles("tests/fixtures/synthetic.bmp");
  await expect(page.locator("a[download]")).toBeVisible();
  await open(page);
  await expect(panel.getByText(copy.offline)).toBeVisible();
  await expect(panel.getByText(copy.ready)).toHaveCount(3);
  await page.keyboard.press("Escape");
  await expect(page.locator("a[download]")).toBeVisible();

  await page.goto("/pdf/");
  const pdf = await PDFDocument.create();
  pdf.addPage().drawText("Example");
  await page.locator('main input[accept*="application/pdf"]').setInputFiles({
    name: "synthetic.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await pdf.save()),
  });
  await page.getByRole("button", { name: "Import (1)" }).click();
  await expect(page.locator("a[download]")).toBeVisible();

  const value = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 800;
    canvas.height = 240;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, 800, 240);
    ctx.fillStyle = "black";
    ctx.font = "72px sans-serif";
    ctx.fillText("Summer 2026", 45, 140);
    return canvas.toDataURL().split(",")[1];
  });
  const photo = {
    name: "synthetic.png",
    mimeType: "image/png",
    buffer: Buffer.from(value, "base64"),
  };
  await page.goto("/ocr/");
  await page.locator("main input[type=file]").setInputFiles(photo);
  await page.getByRole("button", { name: "Extract text", exact: true }).click();
  await expect(
    page.getByRole("textbox", { name: "Recognized text" }),
  ).toHaveValue(/Summer 2026/i, { timeout: 20000 });
  await page.goto("/remove-background/");
  await page.locator("main input[type=file]").setInputFiles(photo);
  await page
    .getByRole("button", { name: "Remove background", exact: true })
    .click();
  await expect(page.locator("a[download]")).toBeVisible({ timeout: 30000 });
  expect(await contents(page)).toEqual(before);

  await open(page);
  await panel.getByRole("button", { name: copy.remove }).click();
  const confirm = page.getByRole("dialog", { name: copy.confirm });
  await expect(confirm.getByRole("button", { name: "Cancel" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(panel.getByRole("button", { name: copy.remove })).toBeFocused();
  await panel.getByRole("button", { name: copy.remove }).click();
  await confirm.getByRole("button", { name: copy.remove }).click();
  await expect(panel.getByText(copy.ready)).toHaveCount(0);
  expect(await contents(page)).toEqual([]);
  expect(await page.evaluate(() => caches.has("other-app"))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(page.locator("a[download]")).toBeVisible();
});

test("cancels downloads, rejects changed assets and retries the Ukrainian pack", async ({
  page,
  context,
}) => {
  test.setTimeout(90000);
  const uk = offlineCopy.uk;
  await page.goto("/uk/");
  await page.getByRole("button", { name: uk.title }).click();
  const panel = page.getByRole("dialog");
  const core = panel.getByRole("group", { name: new RegExp(uk.core) });
  const download = core.getByRole("button", { name: uk.download });
  await expect(download).toBeEnabled();
  const { promise: intercepted, resolve: started } =
    Promise.withResolvers<void>();
  const { promise: paused, resolve: release } = Promise.withResolvers<void>();
  await context.route(
    "**/brand.svg",
    async (route) => {
      started();
      await paused;
      await route.abort();
    },
    { times: 1 },
  );
  await download.click();
  await intercepted;
  await core.getByRole("button", { name: /Скасувати/ }).click();
  release();
  await expect(download).toBeEnabled();
  await expect(panel.getByRole("alert")).toHaveCount(0);
  await expect(panel.getByText(uk.ready)).toHaveCount(0);
  await context.route(
    "**/brand.svg",
    (route) => route.fulfill({ contentType: "image/svg+xml", body: "<svg/>" }),
    { times: 1 },
  );
  await download.click();
  await expect(panel.getByRole("alert")).toHaveText(uk.failed);
  expect((await contents(page)).some((url) => url.endsWith("brand.svg"))).toBe(
    false,
  );
  await download.click();
  await expect(core.getByText(uk.ready)).toBeVisible({ timeout: 45000 });
  expect(
    (await contents(page)).some((url) => new URL(url).pathname === "/"),
  ).toBe(false);
  await context.setOffline(true);
  await page.goto("/uk/stysnuty-foto-do-200-kb/");
  await page
    .locator("main input[type=file]")
    .setInputFiles("tests/fixtures/synthetic.bmp");
  await expect(page.locator("a[download]")).toBeVisible();
});

test("prompts only on a click and offers install instructions without offline storage @smoke", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Reflect.deleteProperty(Navigator.prototype, "serviceWorker");
  });
  await page.goto("/faq/");
  await page.getByRole("button", { name: copy.title }).click();
  await expect(page.getByText(copy.unsupported)).toBeVisible();
  await expect(page.getByText(copy.instructions)).toBeVisible();
  await page.evaluate(() => {
    const event = Object.assign(
      new Event("beforeinstallprompt", { cancelable: true }),
      {
        prompt: async () => {
          window.dispatchEvent(new Event("appinstalled"));
        },
      },
    );
    window.dispatchEvent(event);
  });
  await expect(page.getByText(copy.installed)).toHaveCount(0);
  await page.getByRole("button", { name: copy.install, exact: true }).click();
  await expect(page.getByText(copy.installed)).toBeVisible();
});
