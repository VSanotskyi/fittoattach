import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import {
  imageFormats,
  MAX_OUTPUT_BYTES,
  outputExtensions,
  type OutputMime,
} from "../../src/lib/image-processing";
import { inspectImage } from "../../src/lib/image-processing/inspect";

const originalMessage = "This file is already within 2 MB. Use the original.";

async function fixture(
  page: Page,
  kind:
    "jpeg" | "portrait" | "large" | "overEdge" | "png" | "webp" | "largeWebp",
) {
  const base64 = await page.evaluate((kind) => {
    const canvas = document.createElement("canvas");
    const oriented =
      kind === "portrait" || kind === "large" || kind === "largeWebp";
    canvas.width =
      kind === "large"
        ? 8000
        : kind === "overEdge"
          ? 8193
          : oriented
            ? 2400
            : 64;
    canvas.height = kind === "large" ? 6000 : oriented ? 1600 : 48;
    const context = canvas.getContext("2d")!;
    if (oriented) {
      const image = context.createImageData(
        canvas.width,
        kind === "large" ? 1600 : canvas.height,
      );
      let seed = 123;
      for (let index = 0; index < image.data.length; index += 4) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        image.data[index] = seed >>> 24;
        image.data[index + 1] = (seed >>> 16) & 255;
        image.data[index + 2] = (seed >>> 8) & 255;
        image.data[index + 3] = 255;
      }
      context.putImageData(image, 0, 0);
      context.translate(0, canvas.height);
      context.rotate(-Math.PI / 2);
      context.scale(canvas.height / 1600, canvas.width / 2400);
      context.fillStyle = "#fff";
      context.fillRect(0, 0, 1600, 160);
      context.fillStyle = "#000";
      context.fillRect(40, 90, 300, 40);
      context.font = "28px sans-serif";
      context.fillText("Synthetic portrait - small text", 40, 55);
    } else {
      context.fillStyle = "#e32";
      context.fillRect(0, 0, kind === "webp" ? 64 : 32, 48);
    }
    return canvas
      .toDataURL(
        kind === "webp" || kind === "largeWebp"
          ? "image/webp"
          : kind === "png"
            ? "image/png"
            : "image/jpeg",
        kind === "large" ? 0.85 : 1,
      )
      .split(",")[1];
  }, kind);

  const bytes = Buffer.from(base64, "base64");
  if (kind !== "portrait" && kind !== "large") return bytes;

  const exif = Buffer.from(
    "ffe100224578696600004d4d002a00000008000101120003000000010006000000000000",
    "hex",
  );
  return Buffer.concat([bytes.subarray(0, 2), exif, bytes.subarray(2)]);
}

async function select(
  page: Page,
  name: string,
  mimeType: string,
  buffer: Buffer,
) {
  await page
    .locator('input[type="file"]')
    .setInputFiles({ name, mimeType, buffer });
}

async function chooseFormat(page: Page, format: "JPEG" | "PNG" | "WebP") {
  await page.getByRole("combobox", { name: "Output format" }).click();
  await page.getByRole("option", { name: format, exact: true }).click();
}

async function save(
  page: Page,
  output: OutputMime = "image/jpeg",
  maxBytes = MAX_OUTPUT_BYTES,
) {
  const format = imageFormats[output];
  const link = page.getByRole("link", { name: `Save ${format}` });
  // WebP can require several encoding passes on CI. The heading appears
  // during processing, but the download link only exists once encoding succeeds.
  await expect(link).toBeVisible({
    timeout: output === "image/webp" ? 20_000 : undefined,
  });
  const blob = await link.evaluate(async (element) => {
    const response = await fetch((element as HTMLAnchorElement).href);
    const blob = await response.blob();
    return { type: blob.type, size: blob.size };
  });
  expect(blob.type).toBe(output);
  expect(blob.size).toBeLessThanOrEqual(maxBytes);
  const divisor =
    blob.size >= 1_000_000 ? 1_000_000 : blob.size >= 1_000 ? 1_000 : 1;
  const size = new Intl.NumberFormat("en", {
    style: "unit",
    unit:
      divisor === 1_000_000
        ? "megabyte"
        : divisor === 1_000
          ? "kilobyte"
          : "byte",
    unitDisplay: "short",
    maximumFractionDigits: 2,
  }).format(blob.size / divisor);
  await expect(
    page
      .getByText(`${format} · ${size}`, {
        exact: true,
      })
      .filter({ visible: true })
      .first(),
  ).toBeVisible();

  const downloading = page.waitForEvent("download");
  await link.click();
  const download = await downloading;
  expect(download.suggestedFilename()).toBe(
    `fit-to-attach.${outputExtensions[output]}`,
  );
  const path = test.info().outputPath(download.suggestedFilename());
  await download.saveAs(path);
  const bytes = await readFile(path);
  expect(bytes.length).toBe(blob.size);
  expect(inspectImage(bytes)).toMatchObject({ mime: output });
  return { bytes, path };
}

async function checkAttachment(page: Page, path: string) {
  await page.setContent(
    '<form><label>Test attachment <input type="file" accept="image/jpeg"></label></form>',
  );
  const input = page.getByLabel("Test attachment");
  await input.setInputFiles(path);
  return input.evaluate(async (element: HTMLInputElement) => {
    const file = element.files![0];
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext("2d")!;
    context.drawImage(bitmap, 0, 0);
    bitmap.close();

    function pixel(x: number, y: number) {
      return Array.from(context.getImageData(x, y, 1, 1).data);
    }

    const textContrast = context.getImageData(
      Math.floor(canvas.width * 0.025),
      Math.floor(canvas.height * 0.011),
      Math.max(1, Math.floor(canvas.width * 0.28)),
      Math.max(1, Math.floor(canvas.height * 0.013)),
    ).data;
    const ink = textContrast.filter(
      (channel, index) => index % 4 === 0 && channel < 64,
    ).length;
    const paper = textContrast.filter(
      (channel, index) => index % 4 === 0 && channel > 220,
    ).length;

    return {
      ink,
      paper,
      type: file.type,
      size: file.size,
      width: canvas.width,
      height: canvas.height,
      rightPixel: pixel(
        Math.max(0, canvas.width - 3),
        Math.min(3, canvas.height - 1),
      ),
      topMark: pixel(
        Math.floor(canvas.width / 10),
        Math.floor(canvas.height * 0.045),
      ),
    };
  });
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

for (const { route, locale, choose, empty, key } of [
  {
    route: "/",
    locale: "uk-UA",
    choose: "Choose a photo",
    empty: "No file selected",
    key: "Enter",
  },
  {
    route: "/uk/",
    locale: "en-US",
    choose: "Обрати фото",
    empty: "Файл не вибрано",
    key: "Space",
  },
]) {
  test.describe(`photo picker at ${route} with browser locale ${locale}`, () => {
    test.use({ locale, viewport: { width: 320, height: 740 } });

    test(`opens with ${key} and shows the file name at 320 px`, async ({
      page,
    }) => {
      await page.goto(route);
      const button = page.getByRole("button", { name: choose, exact: true });
      const fileStatus = page.locator("#photo-file-status");
      await expect(fileStatus).toHaveText(empty);
      await expect(page.locator('input[type="file"]')).toBeHidden();

      const name = "Фото-" + "long".repeat(30) + ".webp";
      const buffer = await fixture(page, "webp");
      const opening = page.waitForEvent("filechooser");
      await button.press(key);
      await (await opening).setFiles({ name, mimeType: "image/webp", buffer });
      await expect(fileStatus).toHaveText(name);
      const saveLink = page.locator("a[download]");
      await expect(saveLink).toHaveAttribute("href", /^blob:/);
      const firstUrl = await saveLink.getAttribute("href");
      await expect(page.locator('input[type="file"]')).toHaveValue("");

      const repeat = page.waitForEvent("filechooser");
      await button.press(key);
      await (await repeat).setFiles({ name, mimeType: "image/webp", buffer });
      await expect(saveLink).not.toHaveAttribute("href", firstUrl!);
      await expect(saveLink).toHaveAttribute("href", /^blob:/);

      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(320);
    });
  });
}

test("uses the original WebP and only offers a download for its JPEG conversion", async ({
  page,
}) => {
  const source = await fixture(page, "webp");
  expect(inspectImage(source)).toMatchObject({ mime: "image/webp" });
  expect(source.length).toBeLessThanOrEqual(MAX_OUTPUT_BYTES);
  await select(page, "mislabeled.jpg", "image/jpeg", source);
  const format = page.getByRole("combobox", { name: "Output format" });
  await expect(format).toHaveText("JPEG");
  const unchanged = page.getByText(originalMessage, { exact: true });
  const download = page.locator("a[download]");
  const tool = page.locator('div[data-slot="card"]').filter({ has: format });
  const previewCards = tool.getByRole("heading", { level: 3 });

  await chooseFormat(page, "WebP");
  await expect(unchanged).toBeVisible();
  await expect(previewCards).toHaveText(["Original"]);
  await expect(download).toHaveCount(0);
  await expect(format).toBeEnabled();
  await format.click();
  await expect(page.getByRole("option")).toHaveText(["JPEG", "PNG", "WebP"]);
  await page.getByRole("option", { name: "JPEG", exact: true }).click();

  await expect(page.getByText(/^WebP · /)).toBeVisible();
  await expect(previewCards).toHaveText(["Original", "Ready JPEG"]);
  await expect(
    page.getByText(
      "The JPEG is larger than the original, but still fits the 2 MB limit.",
    ),
  ).toBeVisible();
  const { bytes } = await save(page);
  expect(bytes.length).toBeGreaterThan(source.length);
  const jpegUrl = (await download.getAttribute("href"))!;

  await chooseFormat(page, "WebP");
  await expect(unchanged).toBeVisible();
  await expect(previewCards).toHaveText(["Original"]);
  await expect(download).toHaveCount(0);
  expect(
    await page.evaluate(async (url) => {
      try {
        await fetch(url);
        return true;
      } catch {
        return false;
      }
    }, jpegUrl),
  ).toBe(false);
});

test("saves a newly compressed WebP when the original WebP is over 2 MB", async ({
  page,
}) => {
  const source = await fixture(page, "largeWebp");
  expect(inspectImage(source)).toMatchObject({ mime: "image/webp" });
  expect(source.length).toBeGreaterThan(MAX_OUTPUT_BYTES);
  await select(page, "large.webp", "image/webp", source);
  await chooseFormat(page, "WebP");
  await expect(page.getByRole("heading", { name: "Ready WebP" })).toBeVisible();
  const { bytes } = await save(page, "image/webp");
  expect(bytes.length).toBeLessThan(source.length);
});

test("decodes HEIC locally even when the page browser decoder rejects it", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const create = window.createImageBitmap.bind(window);
    window.createImageBitmap = (async (
      ...args: Parameters<typeof createImageBitmap>
    ) => {
      const source = args[0];
      if (source instanceof Blob && /^image\/hei[cf]$/.test(source.type)) {
        throw new DOMException("Native HEIC unavailable", "InvalidStateError");
      }
      return Reflect.apply(create, window, args);
    }) as typeof createImageBitmap;
  });
  await page.goto("/");
  await select(
    page,
    "photo.heic",
    "image/heic",
    await readFile("tests/fixtures/synthetic.heic"),
  );
  await expect(page.getByText(/^HEIC · /)).toBeVisible();
  await page.getByRole("button", { name: "Open preview: Original" }).click();
  const preview = page.getByRole("dialog").getByRole("img");
  await expect
    .poll(() => preview.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBe(64);
  await page.keyboard.press("Escape");
  await save(page);
});

for (const [format, label] of [
  ["bmp", "BMP"],
  ["avif", "AVIF"],
] as const) {
  test(`converts a synthetic ${label} to JPEG`, async ({ page }) => {
    await page.goto("/");
    await select(
      page,
      `photo.${format}`,
      `image/${format}`,
      await readFile(`tests/fixtures/synthetic.${format}`),
    );
    await expect(page.getByText(new RegExp(`^${label} · `))).toBeVisible();
    await save(page);
  });
}

test("requires confirmation before keeping only the first GIF frame", async ({
  page,
}) => {
  await page.goto("/");
  const single = Buffer.from(
    "R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
    "base64",
  );
  const frame = single.subarray(single.indexOf(0x2c), -1);
  const animated = Buffer.concat([
    single.subarray(0, -1),
    frame,
    Buffer.from([0x3b]),
  ]);
  await select(page, "photo.gif", "image/gif", animated);
  await expect(page.getByText(/Only the first frame/)).toBeVisible();
  await expect(page.getByRole("link", { name: "Save JPEG" })).toHaveCount(0);
  await page.getByRole("button", { name: "Use first frame" }).click();
  await expect(page.getByText(/transparent areas/)).toBeVisible();
  await expect(page.getByRole("link", { name: "Save JPEG" })).toHaveCount(0);
  await page.getByRole("button", { name: "Use white background" }).click();
  await save(page);
});

test("keeps an unchanged JPEG local without offering a copy", async ({
  page,
}) => {
  const favicon = new URL("/brand.svg", page.url()).href;
  const requests: string[] = [];
  page.on("request", (request) => {
    // Chromium can request the favicon after the page load event.
    if (
      request.resourceType() === "other" &&
      request.method() === "GET" &&
      request.url() === favicon &&
      request.postData() === null
    )
      return;
    if (/^https?:/.test(request.url())) requests.push(request.url());
  });
  const input = await fixture(page, "jpeg");
  await select(page, "private-name.jpg", "image/jpeg", input);
  await expect(page.locator("#photo-file-status")).toHaveText(
    "private-name.jpg",
  );
  await expect(page.getByText(originalMessage, { exact: true })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Ready JPEG", exact: true }),
  ).toHaveCount(0);
  await expect(page.locator("a[download]")).toHaveCount(0);
  await expect(page.getByText(/larger than the original/)).toHaveCount(0);
  expect(requests).toEqual([]);
});

test("compresses a large EXIF-oriented portrait upright", async ({ page }) => {
  const input = await fixture(page, "portrait");
  expect(input.length).toBeGreaterThan(MAX_OUTPUT_BYTES);
  await select(page, "portrait.jpg", "image/jpeg", input);
  const { path } = await save(page);
  const image = await checkAttachment(page, path);
  expect(image.height).toBeGreaterThan(image.width);
  expect(image.height / image.width).toBeCloseTo(1.5, 2);
  expect(image.topMark[0]).toBeLessThan(30);
});

test("resizes a 48 MP JPEG and preserves its EXIF orientation and detail", async ({
  page,
}) => {
  const input = await fixture(page, "large");
  expect(input.length).toBeGreaterThan(MAX_OUTPUT_BYTES);
  expect(input.length).toBeLessThan(32 * 1024 * 1024);
  await select(page, "48mp.jpg", "image/jpeg", input);
  const { path } = await save(page);
  const image = await checkAttachment(page, path);
  expect(image.height).toBe(4096);
  expect(image.ink).toBeGreaterThan(100);
  expect(image.paper).toBeGreaterThan(image.ink);
  expect(image.height / image.width).toBeCloseTo(4 / 3, 2);
  expect(image.topMark[0]).toBeLessThan(30);
});

test("rejects a JPEG wider than the decode limit", async ({ page }) => {
  const input = await fixture(page, "overEdge");
  await select(page, "wide.jpg", "image/jpeg", input);
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "8,192 pixels per side",
  );
  await expect(page.getByRole("link", { name: "Save JPEG" })).toHaveCount(0);
});

test("waits for explicit consent before replacing transparency with white", async ({
  page,
}) => {
  const input = await fixture(page, "png");
  await select(page, "alpha.png", "image/png", input);
  await expect(
    page.getByText(/replace them with a white background/),
  ).toBeVisible();
  await expect(
    page.getByText("Processing photo...", { exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Open preview: Original" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Save JPEG" })).toHaveCount(0);
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(
    page.getByText(/replace them with a white background/),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Choose a photo" }),
  ).toBeFocused();
  await expect(
    page.getByText("No file selected", { exact: true }),
  ).toBeVisible();

  await select(page, "alpha.png", "image/png", input);
  await page.getByRole("button", { name: "Use white background" }).click();
  const { path } = await save(page);
  expect((await checkAttachment(page, path)).rightPixel).toEqual([
    255, 255, 255, 255,
  ]);
});

test("replaces a previous result and reports corrupted and unsupported input", async ({
  page,
}) => {
  const image = await fixture(page, "jpeg");
  await select(page, "valid.webp", "image/webp", await fixture(page, "webp"));
  const saveLink = page.getByRole("link", { name: "Save JPEG" });
  const url = (await saveLink.getAttribute("href"))!;
  await select(page, "broken.jpg", "image/jpeg", image.subarray(0, -2));
  const alert = page.getByRole("main").getByRole("alert");
  await expect(alert).toHaveCount(1);
  await expect(alert).toContainText("could not be read");
  await expect(
    page.getByRole("heading", { name: "Original", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("Processing photo...", { exact: true }),
  ).toHaveCount(0);
  await expect(saveLink).toHaveCount(0);
  expect(
    await page.evaluate(
      async (url) =>
        fetch(url).then(
          () => false,
          () => true,
        ),
      url,
    ),
  ).toBe(true);
  await select(
    page,
    "broken.heic",
    "image/heic",
    Buffer.from("000000186674797068656963", "hex"),
  );
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "could not be read",
  );

  await select(page, "photo.svg", "image/svg+xml", Buffer.from("<svg/>"));
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "unsupported",
  );
});

test("reports a localized encoder failure and recovers on the next photo", async ({
  page,
}) => {
  await page.goto("/uk/");
  const source = await fixture(page, "webp");
  await page.evaluate(() => {
    const toBlob = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function (callback, type, quality) {
      if (type === "image/jpeg") {
        HTMLCanvasElement.prototype.toBlob = toBlob;
        callback(null);
        return;
      }
      toBlob.call(this, callback, type, quality);
    };
  });

  await select(page, "failed.webp", "image/webp", source);
  const alert = page.getByRole("main").getByRole("alert");
  await expect(alert).toHaveText(
    "Браузер не зміг створити файл JPEG. Спробуй інший формат або фото.",
  );
  await expect(page.locator("a[download]")).toHaveCount(0);

  await select(page, "replacement.webp", "image/webp", source);
  await expect(alert).toHaveCount(0);
  const saveLink = page.getByRole("link", { name: "Зберегти JPEG" });
  await expect(saveLink).toBeVisible();
  const downloading = page.waitForEvent("download");
  await saveLink.click();
  const download = await downloading;
  expect(download.suggestedFilename()).toBe("fit-to-attach.jpg");
  const bytes = await readFile((await download.path())!);
  expect(bytes.length).toBeGreaterThan(0);
  expect(bytes.length).toBeLessThanOrEqual(MAX_OUTPUT_BYTES);
  expect(inspectImage(bytes)).toMatchObject({ mime: "image/jpeg" });
});

test("reports an unreachable limit when the encoder stays over budget", async ({
  page,
}) => {
  const image = await fixture(page, "png");
  const jpeg = await fixture(page, "jpeg");
  await page.evaluate(
    ({ size, bytes }) => {
      HTMLCanvasElement.prototype.toBlob = (callback) => {
        callback(
          new Blob(
            [Uint8Array.from(bytes), new Uint8Array(size - bytes.length)],
            { type: "image/jpeg" },
          ),
        );
      };
    },
    { size: MAX_OUTPUT_BYTES + 1, bytes: Array.from(jpeg) },
  );
  await select(page, "alpha.png", "image/png", image);
  await page.getByRole("button", { name: "Use white background" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "could not fit",
  );
  await expect(page.getByRole("link", { name: "Save JPEG" })).toHaveCount(0);
});

async function chooseSizeLimit(page: Page, label: string) {
  await page.getByRole("combobox", { name: "Size limit per photo" }).click();
  await page.getByRole("option", { name: label, exact: true }).click();
}

test("compresses to 500 KB without changing the landing page preset", async ({
  page,
}) => {
  await page.goto("/compress-image-to-500kb/");
  await expect(
    page.getByRole("combobox", { name: "Size limit per photo" }),
  ).toHaveText("500 KB");
  await select(
    page,
    "large.jpg",
    "image/jpeg",
    await fixture(page, "portrait"),
  );
  await save(page, "image/jpeg", 500_000);
});

test("converts HEIC to JPG with the conversion page defaults", async ({
  page,
}) => {
  await page.goto("/heic-to-jpg/");
  await expect(
    page.getByRole("combobox", { name: "Size limit per photo" }),
  ).toHaveText("5 MB");
  await select(
    page,
    "photo.heic",
    "image/heic",
    await readFile("tests/fixtures/synthetic.heic"),
  );
  await save(page, "image/jpeg", 5_000_000);
});

test("uses the strict shortcut and returns focus to the shared limit", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 680 });
  const limit = page.getByRole("combobox", { name: "Size limit per photo" });
  const shortcut = page.getByRole("button", { name: "Under 2 MB? Use 1.9 MB" });
  await shortcut.click();
  await expect(limit).toHaveText("1.9 MB");
  await expect(limit).toBeFocused();
  await expect(shortcut).toHaveCount(0);
  await chooseSizeLimit(page, "2 MB");
  await expect(shortcut).toBeVisible();
});

test("keeps a large photo strictly below 2 MB with the 1.9 MB preset", async ({
  page,
}) => {
  const original = await fixture(page, "portrait");
  expect(original.length).toBeGreaterThan(2_000_000);
  await chooseSizeLimit(page, "1.9 MB");
  await select(page, "portrait.jpg", "image/jpeg", original);
  await save(page, "image/jpeg", 1_900_000);
});

test("reprocesses the original under the default, preset, and custom limits", async ({
  page,
}) => {
  const original = await fixture(page, "portrait");
  expect(original.length).toBeGreaterThan(2_000_000);
  await page.evaluate(() => {
    const decode = window.createImageBitmap;
    let original: File | undefined;
    let count = 0;
    window.createImageBitmap = ((
      source: ImageBitmapSource,
      ...options: unknown[]
    ) => {
      if (source instanceof File) {
        original ??= source;
        document.body.dataset.sourceDecodes = String(++count);
        if (source !== original) document.body.dataset.sourceChanged = "true";
      }
      return Reflect.apply(decode, window, [source, ...options]);
    }) as typeof createImageBitmap;
  });

  const body = page.locator("body");
  const limit = page.getByRole("combobox", { name: "Size limit per photo" });
  const download = page.locator("a[download]");
  await expect(limit).toHaveText("2 MB");
  await select(page, "portrait.jpg", "image/jpeg", original);
  const defaultResult = await save(page);
  expect(defaultResult.bytes.length).toBeGreaterThan(500_000);
  await expect(body).toHaveAttribute("data-source-decodes", "1");

  await chooseSizeLimit(page, "500 KB");
  await save(page, "image/jpeg", 500_000);
  await expect(body).toHaveAttribute("data-source-decodes", "2");

  await chooseSizeLimit(page, "Custom limit");
  const value = page.getByRole("textbox", { name: "Limit value" });
  await value.fill("1.5");
  await save(page, "image/jpeg", 1_500_000);
  await expect(body).toHaveAttribute("data-source-decodes", "3");
  await expect(body).not.toHaveAttribute("data-source-changed", "true");
  const previousUrl = (await download.getAttribute("href"))!;

  await value.fill("0.09");
  await expect(value).toHaveAttribute("aria-invalid", "true");
  await expect(
    page.getByText(/Enter a value from 100 KB to 10 MB/),
  ).toBeVisible();
  await chooseFormat(page, "WebP");
  await expect(download).toHaveCount(0);
  expect(
    await page.evaluate(
      (url) =>
        fetch(url).then(
          () => true,
          () => false,
        ),
      previousUrl,
    ),
  ).toBe(false);
  await expect(body).toHaveAttribute("data-source-decodes", "3");

  await value.fill("1.5");
  await save(page, "image/webp", 1_500_000);
  await expect(body).toHaveAttribute("data-source-decodes", "4");
  await expect(body).not.toHaveAttribute("data-source-changed", "true");
});

test("reports a 500 KB limit the encoder misses by one byte", async ({
  page,
}) => {
  const original = await fixture(page, "portrait");
  const jpeg = await fixture(page, "jpeg");
  await page.evaluate((bytes) => {
    const padding = new Uint8Array(500_001 - bytes.length);
    HTMLCanvasElement.prototype.toBlob = (callback) =>
      callback(
        new Blob([Uint8Array.from(bytes), padding], { type: "image/jpeg" }),
      );
  }, Array.from(jpeg));

  await chooseSizeLimit(page, "500 KB");
  await select(page, "portrait.jpg", "image/jpeg", original);
  await expect(page.getByRole("main").getByRole("alert")).toHaveText(
    "This photo could not fit within 500 KB.",
  );
  await expect(page.locator("a[download]")).toHaveCount(0);
});

test("drops a held result when the limit and format change in quick succession", async ({
  page,
}) => {
  const original = await fixture(page, "png");
  await select(page, "original.png", "image/png", original);
  await page.getByRole("button", { name: "Use white background" }).click();
  await expect(page.getByRole("link", { name: "Save JPEG" })).toBeVisible();
  await page.evaluate(() => {
    const encode = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function (callback, ...options) {
      HTMLCanvasElement.prototype.toBlob = encode;
      encode.call(
        this,
        (blob) => {
          const createUrl = URL.createObjectURL;
          URL.createObjectURL = (value) => {
            if (value instanceof Blob && value.type === "image/jpeg") {
              document.body.dataset.staleResult = "created";
            }
            return createUrl(value);
          };
          window.addEventListener(
            "release-limit-encode",
            () => callback(blob),
            { once: true },
          );
          document.body.dataset.heldLimitEncode = "true";
        },
        ...options,
      );
    };
  });

  await chooseSizeLimit(page, "1 MB");
  const body = page.locator("body");
  await expect(body).toHaveAttribute("data-held-limit-encode", "true");
  await chooseSizeLimit(page, "5 MB");
  await chooseFormat(page, "WebP");
  await chooseSizeLimit(page, "500 KB");
  await expect(page.locator("a[download]")).toHaveCount(0);
  await page.evaluate(() =>
    window.dispatchEvent(new Event("release-limit-encode")),
  );

  await save(page, "image/webp", 500_000);
  await expect(page.getByRole("link", { name: "Save JPEG" })).toHaveCount(0);
  await expect(body).not.toHaveAttribute("data-stale-result", "created");
});

test("selects a custom limit by keyboard and accepts a decimal comma at 320 px", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/uk/");
  const limit = page.getByRole("combobox", { name: "Ліміт розміру на фото" });
  await limit.press("Space");
  await expect(
    page.getByRole("option", { name: "2 МБ", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("End");
  await expect(page.getByRole("option", { name: "Свій ліміт" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(limit).toBeFocused();

  await page.keyboard.press("Tab");
  const value = page.getByRole("textbox", { name: "Значення ліміту" });
  await expect(value).toBeFocused();
  await page.keyboard.type("1,5");
  await expect(value).toHaveAttribute("aria-invalid", "false");
  await page.keyboard.press("Tab");
  const unit = page.getByRole("combobox", { name: "Одиниця ліміту" });
  await expect(unit).toBeFocused();
  const limitHeight = (await limit.boundingBox())!.height;
  expect((await value.boundingBox())!.height).toBe(limitHeight);
  expect((await unit.boundingBox())!.height).toBe(limitHeight);

  const jpeg = await fixture(page, "jpeg");
  await select(page, "photo.jpg", "image/jpeg", jpeg);
  await expect(
    page.getByText("Файл уже вкладається в ліміт 1,5 МБ. Використай оригінал."),
  ).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
});

test("clears the previous download while an oversized PNG fails to fit", async ({
  page,
}) => {
  const png = await fixture(page, "png");
  const source = Buffer.concat([png, Buffer.alloc(MAX_OUTPUT_BYTES)]);
  await select(page, "oversized.png", "image/png", source);
  await page.getByRole("button", { name: "Use white background" }).click();
  const jpeg = page.getByRole("link", { name: "Save JPEG" });
  await expect(jpeg).toBeVisible();
  const jpegUrl = await jpeg.getAttribute("href");

  await page.evaluate((size) => {
    const overBudget = new Blob([new Uint8Array(size)], { type: "image/png" });
    const toBlob = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function (callback, type, quality) {
      if (type !== "image/png")
        return toBlob.call(this, callback, type, quality);
      window.addEventListener(
        "release-png",
        () => {
          HTMLCanvasElement.prototype.toBlob = function (
            finish,
            requestedType,
            requestedQuality,
          ) {
            if (requestedType === "image/png") finish(overBudget);
            else toBlob.call(this, finish, requestedType, requestedQuality);
          };
          callback(overBudget);
        },
        { once: true },
      );
      document.body.dataset.encoding = "held";
    };
  }, MAX_OUTPUT_BYTES + 1);

  await chooseFormat(page, "PNG");
  await expect(page.locator("body")).toHaveAttribute("data-encoding", "held");
  await expect(
    page.getByText("Processing photo...", { exact: true }),
  ).toBeVisible();
  await expect(page.locator("a[download]")).toHaveCount(0);
  await page.evaluate(() => window.dispatchEvent(new Event("release-png")));
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "could not fit",
  );
  await expect(
    page.getByRole("combobox", { name: "Output format" }),
  ).toBeEnabled();
  await expect(page.locator("a[download]")).toHaveCount(0);
  expect(
    await page.evaluate(
      (url) =>
        fetch(url!).then(
          () => true,
          () => false,
        ),
      jpegUrl,
    ),
  ).toBe(false);
});

async function holdJpegEncoding(page: Page) {
  await page.evaluate(() => {
    const toBlob = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function (callback, ...options) {
      window.addEventListener(
        "release-encode",
        () => toBlob.call(this, callback, ...options),
        { once: true },
      );
      document.body.dataset.encoding = "held";
    };
  });
}

test("shows processing, then previews each photo and restores keyboard focus", async ({
  page,
}) => {
  const png = await fixture(page, "png");
  await holdJpegEncoding(page);
  await select(page, "alpha.png", "image/png", png);
  await page.getByRole("button", { name: "Use white background" }).click();
  await expect(page.locator("body")).toHaveAttribute("data-encoding", "held");
  await expect(
    page.getByRole("status").filter({ hasText: "Processing photo..." }),
  ).toBeAttached();
  await expect(page.locator("a[download]")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Open preview: Ready JPEG" }),
  ).toHaveCount(0);

  await page.evaluate(() => window.dispatchEvent(new Event("release-encode")));
  await expect(
    page.getByText("Processing photo...", { exact: true }),
  ).toHaveCount(0);
  const { bytes } = await save(page);

  for (const [label, key, mime, size] of [
    ["Original", "Enter", "image/png", png.length],
    ["Ready JPEG", "Space", "image/jpeg", bytes.length],
  ] as const) {
    const trigger = page.getByRole("button", {
      name: `Open preview: ${label}`,
    });
    await trigger.press(key);
    const dialog = page.getByRole("dialog", { name: label });
    const close = dialog.getByRole("button", { name: "Close preview" });
    await expect(close).toBeFocused();
    const photo = dialog.getByRole("img", { name: label });
    expect(
      await photo.evaluate(async (image: HTMLImageElement) => {
        const blob = await (await fetch(image.src)).blob();
        return { type: blob.type, size: blob.size };
      }),
    ).toEqual({ type: mime, size });
    await close.press(label === "Original" ? "Escape" : "Enter");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  }
});

test("shows readable sizes, and closes icon-only previews outside but not inside", async ({
  page,
}) => {
  const png = await fixture(page, "png");
  await select(page, "alpha.jpg", "image/jpeg", png);
  await expect(page.getByText(/^PNG · /)).toBeVisible();
  await page.getByRole("button", { name: "Use white background" }).click();
  const trigger = page.getByRole("button", {
    name: "Open preview: Ready JPEG",
  });
  await expect(
    page.getByRole("heading", { name: "Original", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Ready JPEG", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("JPG, PNG, WebP, AVIF, GIF, BMP, HEIC/HEIF", {
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.getByText(/Input format:/)).toHaveCount(0);
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Ready JPEG" });
  const close = dialog.getByRole("button", { name: "Close preview" });
  await expect(close).toHaveText("");
  await expect(close.locator('svg.lucide-x[aria-hidden="true"]')).toHaveCount(
    1,
  );
  await dialog.getByRole("img").click();
  await expect(dialog).toBeVisible();
  await page.mouse.click(2, 2);
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await close.click();
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("discarded processing cannot replace a new selection", async ({
  page,
}) => {
  const png = await fixture(page, "png");
  const jpeg = await fixture(page, "jpeg");
  await holdJpegEncoding(page);
  await select(page, "first.png", "image/png", png);
  await page.getByRole("button", { name: "Use white background" }).click();
  await expect(page.locator("body")).toHaveAttribute("data-encoding", "held");

  const before = page.getByRole("button", { name: "Open preview: Original" });
  await before.click();
  const staleUrl = (await page
    .getByRole("dialog")
    .getByRole("img")
    .getAttribute("src"))!;
  await page.keyboard.press("Escape");
  await select(page, "second.jpg", "image/jpeg", jpeg);
  await expect(page.getByText("second.jpg")).toBeVisible();
  await expect(page.locator("a[download]")).toHaveCount(0);
  await page.evaluate(() => window.dispatchEvent(new Event("release-encode")));
  await expect(page.getByText(originalMessage, { exact: true })).toBeVisible();
  await expect(page.locator("a[download]")).toHaveCount(0);
  expect(
    await page.evaluate(
      (url) =>
        fetch(url).then(
          () => false,
          () => true,
        ),
      staleUrl,
    ),
  ).toBe(true);
});

test("fits German preview cards and the save action in two columns at 320 px", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/de/");
  await select(
    page,
    "langes-foto.png",
    "image/png",
    await fixture(page, "png"),
  );
  await expect(page.getByText(/transparente Bereiche/)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  await page.getByRole("button", { name: /weißen hintergrund/i }).click();
  const before = page.getByRole("button", {
    name: "Fotovorschau öffnen: Original",
  });
  const after = page.getByRole("button", {
    name: "Fotovorschau öffnen: Fertiges JPEG",
  });
  const save = page.getByRole("link", { name: "JPEG speichern" });
  await expect(before).toBeVisible();
  await expect(after).toBeVisible();
  await expect(
    before.locator('svg.lucide-fullscreen[aria-hidden="true"]'),
  ).toBeVisible();
  await expect(
    after.locator('svg.lucide-fullscreen[aria-hidden="true"]'),
  ).toBeVisible();
  await expect(save).toBeVisible();

  const left = (await before.boundingBox())!;
  const right = (await after.boundingBox())!;
  const action = (await save.boundingBox())!;
  expect(left.y).toBe(right.y);
  expect(left.x + left.width).toBeLessThan(right.x);
  expect(action.y).toBeGreaterThan(right.y + right.height);
  const tool = page.locator('div[data-slot="card"]').filter({ has: save });
  const width = await tool.evaluate((element) => {
    const style = getComputedStyle(element);
    return (
      element.clientWidth -
      parseFloat(style.paddingLeft) -
      parseFloat(style.paddingRight)
    );
  });
  expect(action.width).toBeCloseTo(width, 0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  await after.press("Enter");
  await expect(
    page.getByRole("button", { name: "Fotovorschau schließen" }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await select(
    page,
    "bereits-passend.jpg",
    "image/jpeg",
    await fixture(page, "jpeg"),
  );
  await expect(
    page.getByText(
      "Die Datei ist bereits höchstens 2 MB groß. Verwende das Original.",
      {
        exact: true,
      },
    ),
  ).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
});

for (const width of [320, 1280]) {
  test(`opens an opaque format menu and keeps an unchanged PNG at ${width} px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    const png = await fixture(page, "png");
    await select(page, "original.png", "image/png", png);
    const format = page.getByRole("combobox", { name: "Output format" });
    await expect(
      page.getByText("Вихідний формат", { exact: true }),
    ).toHaveCount(0);
    await expect(format).toHaveText("JPEG");
    await expect(
      page.getByRole("button", { name: "Use white background" }),
    ).toBeVisible();
    await expect(page.locator("a[download]")).toHaveCount(0);
    await page.getByRole("button", { name: "Use white background" }).click();
    await save(page);

    const trigger = (await format.boundingBox())!;
    const sizeLimit = (await page
      .getByRole("combobox", { name: "Size limit per photo" })
      .boundingBox())!;
    expect(trigger.height).toBe(sizeLimit.height);

    await format.press("Enter");
    const menu = page.getByRole("listbox");
    await expect(menu).toBeVisible();
    await menu.evaluate(async (content) => {
      await Promise.all(
        content
          .getAnimations({ subtree: true })
          .map((animation) => animation.finished),
      );
    });
    const popup = (await menu.boundingBox())!;
    await page.evaluate(({ x, y }) => {
      const backdrop = document.createElement("span");
      backdrop.id = "format-menu-backdrop";
      backdrop.textContent = "Page text behind the format menu";
      backdrop.style.position = "fixed";
      backdrop.style.color = "var(--popover-foreground)";
      backdrop.style.left = `${x + 4}px`;
      backdrop.style.top = `${y + 4}px`;
      document.querySelector("main")!.append(backdrop);
    }, popup);
    const backdrop = page.locator("#format-menu-backdrop");
    await expect(backdrop).toBeVisible();

    const styles = await menu.evaluate((content) => {
      const style = getComputedStyle(content);
      const context = document.createElement("canvas").getContext("2d")!;
      context.fillStyle = style.backgroundColor;
      context.fillRect(0, 0, 1, 1);
      return {
        backgroundAlpha: context.getImageData(0, 0, 1, 1).data[3],
        opacity: style.opacity,
        foreground: style.color,
        popoverForeground: getComputedStyle(
          document.getElementById("format-menu-backdrop")!,
        ).color,
      };
    });
    expect(styles).toMatchObject({ backgroundAlpha: 255, opacity: "1" });
    expect(styles.foreground).toBe(styles.popoverForeground);
    expect(styles.foreground).not.toBe("");

    const backgroundText = (await backdrop.boundingBox())!;
    expect(backgroundText.x).toBeGreaterThanOrEqual(popup.x);
    expect(backgroundText.x).toBeLessThan(popup.x + popup.width);
    expect(backgroundText.y).toBeGreaterThanOrEqual(popup.y);
    expect(backgroundText.y + backgroundText.height).toBeLessThanOrEqual(
      popup.y + popup.height,
    );
    for (const name of ["JPEG", "PNG", "WebP"]) {
      await expect(
        menu.getByRole("option", { name, exact: true }),
      ).toBeInViewport({ ratio: 1 });
    }
    await expect(
      menu
        .getByRole("option", { name: "JPEG", selected: true })
        .locator("svg.lucide-check"),
    ).toBeVisible();
    expect(popup.width).toBeGreaterThanOrEqual(trigger.width);
    const side = await menu.getAttribute("data-side");
    expect(side).toMatch(/^(top|bottom)$/);
    if (side === "top") {
      expect(popup.y + popup.height).toBeLessThanOrEqual(trigger.y);
    } else {
      expect(popup.y).toBeGreaterThanOrEqual(trigger.y + trigger.height);
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    await page.keyboard.press("Escape");
    await backdrop.evaluate((node) => node.remove());
    await expect(menu).toBeHidden();
    await expect(format).toBeFocused();
    await expect(format).toHaveCSS("outline-width", "2px");
    await expect(format).toHaveCSS("outline-style", "solid");
    await expect(format).toHaveCSS("box-shadow", "none");
    await expect(format).toHaveText("JPEG");

    await format.press("Space");
    await expect(page.getByRole("option", { name: "JPEG" })).toBeFocused();
    await page.keyboard.press("ArrowDown");
    const pngOption = page.getByRole("option", { name: "PNG" });
    await expect(pngOption).toBeFocused();
    await expect(pngOption).not.toHaveCSS(
      "background-color",
      "rgba(0, 0, 0, 0)",
    );
    await page.keyboard.press("Enter");
    await expect(format).toHaveText("PNG");
    await expect(
      page.getByText(originalMessage, { exact: true }),
    ).toBeVisible();
    await expect(page.locator("a[download]")).toHaveCount(0);
    await chooseFormat(page, "WebP");
    const webp = await save(page, "image/webp");
    const attached = await checkAttachment(page, webp.path);
    expect(attached.rightPixel[3]).toBe(0);

    await page.goto("/uk/");
    await select(page, "original.png", "image/png", png);
    await expect(
      page.getByRole("combobox", { name: "Вихідний формат" }),
    ).toBeVisible();
    await expect(page.getByText("Output format", { exact: true })).toHaveCount(
      0,
    );
  });
}

async function oversizedTransparentPng(page: Page) {
  const png = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1100;
    canvas.height = 900;
    const context = canvas.getContext("2d")!;
    const pixels = context.createImageData(canvas.width, canvas.height);
    let seed = 123;
    for (let index = 0; index < pixels.data.length; index += 4) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      pixels.data[index] = seed >>> 24;
      pixels.data[index + 1] = (seed >>> 16) & 255;
      pixels.data[index + 2] = (seed >>> 8) & 255;
      pixels.data[index + 3] = (index / 4) % canvas.width < 1036 ? 255 : 0;
    }
    context.putImageData(pixels, 0, 0);
    return canvas.toDataURL().split(",")[1];
  });
  const source = Buffer.from(png, "base64");
  expect(source.length).toBeGreaterThan(MAX_OUTPUT_BYTES);
  return source;
}

test("automatically reduces an oversized transparent PNG and clears stale downloads", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  const source = await oversizedTransparentPng(page);
  await select(page, "noise.png", "image/png", source);
  await page.getByRole("button", { name: "Use white background" }).click();
  const jpeg = page.getByRole("link", { name: "Save JPEG" });
  await expect(jpeg).toBeVisible();
  const jpegUrl = await jpeg.getAttribute("href");

  await chooseFormat(page, "PNG");
  const pngLink = page.getByRole("link", { name: "Save PNG" });
  await expect(pngLink).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Reduce resolution" }),
  ).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Cancel" })).toHaveCount(0);
  await expect(jpeg).toHaveCount(0);
  expect(
    await page.evaluate(
      (url) =>
        fetch(url!).then(
          () => true,
          () => false,
        ),
      jpegUrl,
    ),
  ).toBe(false);
  const { bytes, path } = await save(page, "image/png");
  expect(inspectImage(bytes)).toMatchObject({
    mime: "image/png",
    width: 825,
    height: 675,
  });
  expect((await checkAttachment(page, path)).rightPixel[3]).toBe(0);
});

test("discards an oversized PNG retry after switching to WebP", async ({
  page,
}) => {
  const source = await oversizedTransparentPng(page);
  await select(page, "noise.png", "image/png", source);
  await expect(
    page.getByRole("button", { name: "Use white background" }),
  ).toBeVisible();
  await page.evaluate(() => {
    const toBlob = HTMLCanvasElement.prototype.toBlob;
    let pngEncodes = 0;
    HTMLCanvasElement.prototype.toBlob = function (callback, type, quality) {
      if (type !== "image/png" || ++pngEncodes !== 2) {
        toBlob.call(this, callback, type, quality);
        return;
      }

      toBlob.call(
        this,
        (blob) => {
          window.addEventListener("release-png-retry", () => callback(blob), {
            once: true,
          });
          document.body.dataset.pngRetry = String(blob?.size ?? 0);
        },
        type,
      );
    };

    const createObjectURL = URL.createObjectURL;
    URL.createObjectURL = (blob) => {
      if (blob instanceof Blob && blob.type === "image/png") {
        document.body.dataset.stalePngUrl = "created";
      }
      return createObjectURL(blob);
    };
  });

  await chooseFormat(page, "PNG");
  const body = page.locator("body");
  await expect(body).toHaveAttribute("data-png-retry", /^[1-9]\d*$/);
  expect(Number(await body.getAttribute("data-png-retry"))).toBeLessThanOrEqual(
    MAX_OUTPUT_BYTES,
  );
  await chooseFormat(page, "WebP");
  await page.evaluate(() =>
    window.dispatchEvent(new Event("release-png-retry")),
  );

  await save(page, "image/webp");
  await expect(page.getByRole("link", { name: "Save PNG" })).toHaveCount(0);
  await expect(body).not.toHaveAttribute("data-stale-png-url", "created");
});

test("discards a held encode after rapid format changes", async ({ page }) => {
  const png = await fixture(page, "png");
  await holdJpegEncoding(page);
  await select(page, "original.png", "image/png", png);
  await page.getByRole("button", { name: "Use white background" }).click();
  await expect(page.locator("body")).toHaveAttribute("data-encoding", "held");
  await chooseFormat(page, "PNG");
  await chooseFormat(page, "WebP");
  await chooseFormat(page, "PNG");
  await expect(page.locator("a[download]")).toHaveCount(0);
  await page.evaluate(() => window.dispatchEvent(new Event("release-encode")));
  await expect(page.getByText(originalMessage, { exact: true })).toBeVisible();
  await expect(page.locator("a[download]")).toHaveCount(0);
});

test("saves a static first frame after confirmation even when the input is PNG", async ({
  page,
}) => {
  const animated = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACGFjVEwAAAACAAAAAPONk3AAAAAaZmNUTAAAAAAAAAABAAAAAQAAAAAAAAAAAAEACgAAWn8w0AAAAA1JREFUeJxj+M/A8B8ABQAB/4mZPR0AAAAaZmNUTAAAAAEAAAABAAAAAQAAAAAAAAAAAAEACgAAwQzaBAAAABFmZEFUAAAAAnicY2D4z/AfAAQBAf9i5+mcAAAAAElFTkSuQmCC",
    "base64",
  );
  expect(inspectImage(animated)).toMatchObject({
    mime: "image/png",
    animated: true,
  });
  await select(page, "animated.png", "image/png", animated);
  await chooseFormat(page, "PNG");
  await expect(
    page.getByRole("button", { name: "Use first frame" }),
  ).toBeVisible();
  await expect(page.locator("a[download]")).toHaveCount(0);
  await page.getByRole("button", { name: "Use first frame" }).click();
  const { bytes, path } = await save(page, "image/png");
  expect(inspectImage(bytes)).toMatchObject({ animated: false });
  expect((await checkAttachment(page, path)).rightPixel).toEqual([
    255, 0, 0, 255,
  ]);
});

test("processes a mixed batch in order without waiting for consent or errors", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/");
  const png = await fixture(page, "png");
  const jpeg = await fixture(page, "jpeg");
  const webp = await fixture(page, "webp");
  const picker = page.locator('input[type="file"]');
  await picker.setInputFiles([
    { name: "transparent.png", mimeType: "image/png", buffer: png },
    { name: "broken.jpg", mimeType: "image/jpeg", buffer: Buffer.from("bad") },
    { name: "original.jpg", mimeType: "image/jpeg", buffer: jpeg },
    { name: "convert.webp", mimeType: "image/webp", buffer: webp },
  ]);

  const rows = page.locator("li").filter({ has: page.locator("bdi") });
  await expect(rows.locator("bdi")).toHaveText([
    "transparent.png",
    "broken.jpg",
    "original.jpg",
    "convert.webp",
  ]);
  await expect(rows.nth(0)).toContainText("transparent areas");
  await expect(rows.nth(1)).toContainText(/unsupported|could not be read/i);
  await expect(rows.nth(2)).toContainText("Use the original");
  await expect(rows.nth(2).locator("a[download]")).toHaveCount(0);
  const saveConverted = page.getByRole("link", { name: "Save convert.webp" });
  await expect(saveConverted).toHaveAttribute("download", "convert.jpg");
  await expect(rows.nth(3).locator("img")).toBeVisible();
  await expect(rows.nth(3)).toContainText(/Ready JPEG · \d/);
  await expect(page.getByRole("heading", { name: "Original" })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );

  const originalUrl = await saveConverted.getAttribute("href");
  await rows
    .nth(0)
    .getByRole("button", { name: "Use white background" })
    .focus();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("link", { name: "Save transparent.png" }),
  ).toBeVisible();
  await expect(saveConverted).toHaveAttribute("href", originalUrl!);

  await chooseFormat(page, "PNG");
  await expect(rows.nth(0)).toContainText("Use the original");
  await expect(saveConverted).toHaveAttribute("download", "convert.png");
  expect(
    await page.evaluate(async (url) => {
      try {
        await fetch(url!);
        return false;
      } catch {
        return true;
      }
    }, originalUrl),
  ).toBe(true);
});

test("replaces a batch with the first 20 files from a larger selection", async ({
  page,
}) => {
  await page.goto("/uk/");
  await page.evaluate(() => {
    const decode = window.createImageBitmap;
    let calls = 0;
    window.createImageBitmap = ((...args: Parameters<typeof decode>) => {
      document.body.dataset.decodeCalls = String(++calls);
      return Reflect.apply(decode, window, args);
    }) as typeof decode;
  });
  const jpeg = Buffer.concat([
    await fixture(page, "jpeg"),
    Buffer.alloc(110_000),
  ]);
  const files = Array.from({ length: 21 }, (_, index) => ({
    name: `photo-${index + 1}.jpg`,
    mimeType: "image/jpeg",
    buffer: jpeg,
  }));
  const picker = page.locator('input[type="file"]');
  await expect(page.getByText("До 20 фото за раз")).toBeVisible();
  await picker.setInputFiles(files.slice(0, 20));
  await expect(
    page.getByText("Використай оригінал", { exact: false }),
  ).toHaveCount(20);
  const body = page.locator("body");
  await expect(body).toHaveAttribute("data-decode-calls", "20");
  const rows = page.locator("li").filter({ has: page.locator("bdi") });
  await expect(rows.locator("bdi")).toHaveText(
    files.slice(0, 20).map(({ name }) => name),
  );
  const replacement = files.map((file, index) => ({
    ...file,
    name: `replacement-${index + 1}.jpg`,
    buffer: index === 2 ? jpeg.subarray(0, 2) : jpeg,
  }));
  await picker.setInputFiles(replacement);
  await expect(rows.locator("bdi")).toHaveText(
    replacement.slice(0, 20).map(({ name }) => name),
  );
  await expect(rows.nth(2)).toContainText("Не вдалося прочитати зображення");
  await expect(
    rows.getByText("Використай оригінал", { exact: false }),
  ).toHaveCount(19);
  await expect(body).toHaveAttribute("data-decode-calls", "39");
  await expect(page.locator('[data-slot="alert"]')).toHaveCount(0);
  await expect(page.getByText("До 20 фото за раз")).toBeVisible();

  await picker.setInputFiles(files[20]);
  await expect(page.locator("#photo-file-status")).toHaveText("photo-21.jpg");
  await expect(
    page.getByRole("heading", { name: "Оригінал", exact: true }),
  ).toBeVisible();
  await expect(rows).toHaveCount(0);
  await expect(body).toHaveAttribute("data-decode-calls", "40");
});

test("waits for an abandoned decode before starting the replacement batch", async ({
  page,
}) => {
  await page.goto("/");
  const jpeg = await fixture(page, "jpeg");
  const webp = await fixture(page, "webp");
  await page.evaluate(() => {
    const decode = window.createImageBitmap;
    let calls = 0;
    window.createImageBitmap = (async (...args: Parameters<typeof decode>) => {
      document.body.dataset.decodeCalls = String(++calls);
      if (calls === 1) {
        await new Promise<void>((resolve) =>
          window.addEventListener("release-batch-decode", () => resolve(), {
            once: true,
          }),
        );
      }
      return Reflect.apply(decode, window, args);
    }) as typeof decode;
  });
  const picker = page.locator('input[type="file"]');
  const oldFiles = ["old-1.webp", "old-2.webp"].map((name) => ({
    name,
    mimeType: "image/webp",
    buffer: webp,
  }));
  const newFiles = ["new-1.jpg", "new-2.jpg"].map((name) => ({
    name,
    mimeType: "image/jpeg",
    buffer: jpeg,
  }));
  const body = page.locator("body");
  await picker.setInputFiles(oldFiles);
  await expect(body).toHaveAttribute("data-decode-calls", "1");
  await picker.setInputFiles(newFiles);
  await expect(page.getByText("old-1.webp")).toHaveCount(0);
  await expect(page.getByText("Queued", { exact: true })).toHaveCount(2);
  await expect(body).toHaveAttribute("data-decode-calls", "1");
  await page.evaluate(() =>
    window.dispatchEvent(new Event("release-batch-decode")),
  );
  await expect(
    page.getByText("Use the original", { exact: false }),
  ).toHaveCount(2);
  await expect(body).toHaveAttribute("data-decode-calls", "3");
  await expect(page.locator("a[download]")).toHaveCount(0);
});

test("downloads each same-name result within its own limit without sending photos over HTTP", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/");
  await chooseSizeLimit(page, "500 KB");

  const inputs = await page.evaluate(() => {
    return [390, 410].map((width, index) => {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = 400;
      const context = canvas.getContext("2d")!;
      const image = context.createImageData(width, canvas.height);
      let seed = 123 + index;
      for (let offset = 0; offset < image.data.length; offset += 4) {
        for (let channel = 0; channel < 3; channel++) {
          seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
          image.data[offset + channel] = seed >>> 24;
        }
        image.data[offset + 3] = 255;
      }
      context.putImageData(image, 0, 0);
      const mimeType = index === 0 ? "image/jpeg" : "image/webp";
      return {
        width,
        mimeType,
        data: canvas.toDataURL(mimeType, 0.99).split(",")[1],
      };
    });
  });

  // JPEG COM metadata gives the privacy check synthetic metadata to exercise.
  const comment = Buffer.from("synthetic-private-camera-metadata");
  const marker = Buffer.from([0xff, 0xfe, 0, comment.length + 2]);
  const jpeg = Buffer.from(inputs[0].data, "base64");
  const filename = "synthetic-private-photo.jpg";
  const requests: string[] = [];
  page.on("request", (request) => {
    if (/^https?:/.test(request.url()))
      requests.push(`${request.method()} ${request.url()}`);
  });
  await page.locator('input[type="file"]').setInputFiles([
    {
      name: filename,
      mimeType: inputs[0].mimeType,
      buffer: Buffer.concat([
        jpeg.subarray(0, 2),
        marker,
        comment,
        jpeg.subarray(2),
      ]),
    },
    {
      name: filename,
      mimeType: inputs[1].mimeType,
      buffer: Buffer.from(inputs[1].data, "base64"),
    },
  ]);
  await chooseFormat(page, "PNG");

  const rows = page.locator("li").filter({ has: page.locator("bdi") });
  await expect(rows.locator("bdi")).toHaveText([filename, filename]);
  const links = page.getByRole("link", {
    name: `Save ${filename}`,
    exact: true,
  });
  await expect(links).toHaveCount(2);
  await expect(rows.getByText(/^Ready PNG · /)).toHaveCount(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );

  const sizes: number[] = [];
  for (const [index, input] of inputs.entries()) {
    const link = links.nth(index);
    await expect(link).toHaveAttribute(
      "download",
      "synthetic-private-photo.png",
    );
    const expected = await link.evaluate(async (element) => {
      const response = await fetch((element as HTMLAnchorElement).href);
      const blob = await response.blob();
      return {
        mime: blob.type,
        bytes: Array.from(new Uint8Array(await blob.arrayBuffer())),
      };
    });
    expect(expected.mime).toBe("image/png");
    const downloading = page.waitForEvent("download");
    if (index === 0) {
      await page.getByRole("combobox", { name: "Output format" }).focus();
      await page.keyboard.press("Tab");
      await expect(link).toBeFocused();
    }
    await link.press("Enter");
    const download = await downloading;
    expect(download.suggestedFilename()).toBe("synthetic-private-photo.png");
    const bytes = await readFile(await download.path());
    expect(bytes.equals(Buffer.from(expected.bytes))).toBe(true);
    const info = inspectImage(bytes);
    expect(info).toMatchObject({ mime: "image/png" });
    if (typeof info === "string") throw new Error(info);
    // The encoder may downscale to fit. The aspect ratio identifies the row.
    expect(info.width / info.height).toBeCloseTo(input.width / 400, 2);
    expect(bytes.length).toBeLessThanOrEqual(500_000);
    sizes.push(bytes.length);
  }
  expect(sizes[0] + sizes[1]).toBeGreaterThan(500_000);
  expect(requests).toEqual([]);
});

test("invalidates all batch downloads during rapid limit and format changes", async ({
  page,
}) => {
  await page.goto("/");
  const webp = await fixture(page, "webp");
  await page.locator('input[type="file"]').setInputFiles(
    ["first.webp", "second.webp"].map((name) => ({
      name,
      mimeType: "image/webp",
      buffer: webp,
    })),
  );
  const links = page.locator("a[download]");
  await expect(links).toHaveCount(2);
  const oldUrls = await links.evaluateAll((elements) =>
    elements.map((element) => (element as HTMLAnchorElement).href),
  );
  await page.evaluate(() => {
    const encode = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function (callback, ...options) {
      HTMLCanvasElement.prototype.toBlob = encode;
      encode.call(
        this,
        (blob) => {
          const createUrl = URL.createObjectURL;
          URL.createObjectURL = (value) => {
            if (value instanceof Blob && value.type === "image/jpeg")
              document.body.dataset.staleBatchUrl = "created";
            return createUrl(value);
          };
          window.addEventListener(
            "release-batch-encode",
            () => callback(blob),
            { once: true },
          );
          document.body.dataset.heldBatchEncode = "true";
        },
        ...options,
      );
    };
  });
  await chooseSizeLimit(page, "1 MB");
  await expect(page.locator("body")).toHaveAttribute(
    "data-held-batch-encode",
    "true",
  );
  await expect(links).toHaveCount(0);
  await chooseFormat(page, "PNG");
  await chooseSizeLimit(page, "500 KB");
  await expect(links).toHaveCount(0);
  const revoked = await page.evaluate(async (urls) => {
    const outcomes = await Promise.allSettled(urls.map((url) => fetch(url)));
    return outcomes.every(({ status }) => status === "rejected");
  }, oldUrls);
  expect(revoked).toBe(true);
  await page.evaluate(() =>
    window.dispatchEvent(new Event("release-batch-encode")),
  );
  await expect(links).toHaveCount(2);
  await expect(links.nth(0)).toHaveAttribute("download", "first.png");
  await expect(links.nth(1)).toHaveAttribute("download", "second.png");
  await expect(page.locator("body")).not.toHaveAttribute(
    "data-stale-batch-url",
    "created",
  );
});

test("contains portrait and landscape thumbnails inside their batch rows", async ({
  page,
}) => {
  await page.goto("/");
  const images = await page.evaluate(() =>
    [
      [80, 240],
      [240, 80],
    ].map(([width, height]) => {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d")!;
      context.fillStyle = "#157a70";
      context.fillRect(0, 0, width, height);
      return canvas.toDataURL("image/jpeg").split(",")[1];
    }),
  );
  await page.locator('input[type="file"]').setInputFiles(
    images.map((data, index) => ({
      name: index === 0 ? "portrait.jpg" : "landscape.jpg",
      mimeType: "image/jpeg",
      buffer: Buffer.from(data, "base64"),
    })),
  );

  const thumbnails = page.locator("li img");
  await expect(thumbnails).toHaveCount(2);
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    for (const thumbnail of await thumbnails.all()) {
      await expect
        .poll(() =>
          thumbnail.evaluate((image: HTMLImageElement) => {
            const bounds = image.getBoundingClientRect();
            const frame = image.parentElement!.getBoundingClientRect();
            const row = image.closest("li")!.getBoundingClientRect();
            return (
              image.naturalWidth > 0 &&
              bounds.top >= frame.top &&
              bounds.bottom <= frame.bottom &&
              bounds.left >= frame.left &&
              bounds.right <= frame.right &&
              frame.top >= row.top &&
              frame.bottom <= row.bottom &&
              getComputedStyle(image).objectFit === "contain"
            );
          }),
        )
        .toBe(true);
    }
  }
});

test("shortens batch filenames in the middle and keeps the full name available", async ({
  page,
}) => {
  await page.goto("/");
  const jpeg = await fixture(page, "jpeg");
  const names = ["7E7AA7C4-3EED-4644-9562-0F06E0B680D0.jpeg", "IMG_1970.jpeg"];
  await page
    .locator('input[type="file"]')
    .setInputFiles(
      names.map((name) => ({ name, mimeType: "image/jpeg", buffer: jpeg })),
    );
  const longName = page.getByTitle(names[0], { exact: true });
  const shortName = page.getByTitle(names[1], { exact: true });
  await expect(longName).toHaveText(names[0]);
  await expect(shortName).toHaveText(names[1]);

  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    const prefix = longName.locator("span").first();
    const suffix = longName.locator("span").last();
    await expect(prefix).toHaveCSS("text-overflow", "ellipsis");
    expect(
      await prefix.evaluate(
        (element) => element.scrollWidth > element.clientWidth,
      ),
    ).toBe(true);
    await expect(suffix).toHaveText("B680D0.jpeg".slice(-10));
    expect(
      await suffix.evaluate(
        (element) => element.scrollWidth <= element.clientWidth,
      ),
    ).toBe(true);
    expect(
      await shortName
        .locator("span")
        .first()
        .evaluate((element) => element.scrollWidth <= element.clientWidth),
    ).toBe(true);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  }
});

for (const [slug, label, bytes] of [
  ["100kb", "100 KB", 100_000],
  ["200kb", "200 KB", 200_000],
  ["1mb", "1 MB", 1_000_000],
] as const) {
  test(`fits a detailed JPEG within the ${label} page limit`, async ({
    page,
  }) => {
    await page.goto(`/compress-image-to-${slug}/`);
    await expect(
      page.getByRole("combobox", { name: "Size limit per photo" }),
    ).toHaveText(label);
    await select(
      page,
      "photo.jpg",
      "image/jpeg",
      await fixture(page, "portrait"),
    );
    await save(page, "image/jpeg", bytes);
  });
}
for (const format of ["png", "webp"] as const) {
  test(`converts ${format} to JPEG with the page defaults`, async ({
    page,
  }) => {
    await page.goto(`/${format}-to-jpg/`);
    await expect(
      page.getByRole("combobox", { name: "Size limit per photo" }),
    ).toHaveText("5 MB");
    await select(
      page,
      `photo.${format}`,
      `image/${format}`,
      await fixture(page, format),
    );
    if (format === "png")
      await page.getByRole("button", { name: "Use white background" }).click();
    await save(page, "image/jpeg", 5_000_000);
  });
}
