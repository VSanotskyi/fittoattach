import { PDFDocument } from "pdf-lib";
import type { ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { expect, it, onTestFinished } from "vitest";
import { page, userEvent } from "vitest/browser";
import { dictionaries } from "@/app/_localized/dictionaries";
import { PhotoTool } from "@/app/_localized/photo-tool";
import { BlurTool } from "@/app/_localized/blur-tool";
import { WatermarkTool } from "@/app/_localized/watermark-tool";
import { ImagesTool } from "@/app/_localized/images-tool";
import { PhotoExportTool } from "@/app/_localized/photo-export-tool";

const props = {
  locale: "en",
  text: dictionaries.en.photo,
  header: null,
  help: null,
  children: null,
} as const;

function mount(ui: ReactNode) {
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  onTestFinished(() => {
    root.unmount();
    host.remove();
  });
  flushSync(() => root.render(ui));
}

function photo(name = "photo.png", width = 240, height = 120) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ee2222";
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "#114488";
  ctx.fillRect(width / 2, 0, width / 2, height);
  return new Promise<File>((resolve, reject) =>
    canvas.toBlob((blob) =>
      blob
        ? resolve(new File([blob], name, { type: "image/png" }))
        : reject(Error("PNG encoding failed")),
    ),
  );
}

function select(...files: File[]) {
  const input = document.querySelector<HTMLInputElement>(
    "main input[type=file]",
  )!;
  const data = new DataTransfer();
  files.forEach((file) => data.items.add(file));
  input.files = data.files;
  input.dispatchEvent(new Event("change", { bubbles: true }));
}

const button = (name: string) =>
  page.getByRole("button", { name, exact: true });
const links = () =>
  Array.from(document.querySelectorAll<HTMLAnchorElement>("a[download]"));

async function download(index = 0) {
  const link = links()[index];
  if (!link) throw new Error("Download is not ready");
  return (await fetch(link.href)).blob();
}

async function dimensions(index = 0) {
  const file = await download(index);
  const bitmap = await createImageBitmap(file);
  const result = [bitmap.width, bitmap.height, file.type];
  bitmap.close();
  return result;
}

it("commits a square crop only on Apply and restores the previous dimensions on undo", async () => {
  mount(
    <PhotoTool
      {...props}
      pdf={false}
      title="Edit photo"
      description="Choose a photo"
    />,
  );
  select(await photo());
  await expect.poll(() => links().length).toBe(1);
  expect(await dimensions()).toEqual([240, 120, "image/jpeg"]);
  const previous = links()[0].href;
  await button("Edit").click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Rotate 90°" }).click();
  await dialog.getByRole("button", { name: "Cancel" }).click();
  expect(links()[0].href).toBe(previous);
  await button("Edit").click();
  await dialog.getByRole("radio", { name: "1:1", exact: true }).click();
  await dialog.getByRole("button", { name: "Apply" }).click();
  await expect.poll(() => dimensions()).toEqual([120, 120, "image/jpeg"]);
  await button("Undo").click();
  await expect.poll(() => dimensions()).toEqual([240, 120, "image/jpeg"]);
});

it("invalidates a resize above 400% and recovers at the boundary", async () => {
  mount(
    <PhotoTool
      {...props}
      resizing
      pdf={false}
      title="Edit photo"
      description="Choose a photo"
    />,
  );
  select(await photo());
  await expect.poll(() => dimensions()).toEqual([120, 60, "image/jpeg"]);
  const percent = page.getByRole("textbox", { name: /Percentage/ });
  await percent.fill("401");
  await expect.element(percent).toHaveAttribute("aria-invalid", "true");
  expect(links()).toHaveLength(0);
  await percent.fill("400");
  await expect.poll(() => dimensions()).toEqual([960, 480, "image/jpeg"]);
  await button("Undo · Resize image").click();
  await expect.poll(() => dimensions()).toEqual([120, 60, "image/jpeg"]);
});

it("exports an opaque cover only for a committed keyboard selection", async () => {
  mount(<BlurTool {...props} />);
  select(await photo());
  await page.getByRole("radio", { name: "Cover" }).click();
  const canvas = document.querySelector<HTMLCanvasElement>("main canvas")!;
  canvas.focus();
  await userEvent.keyboard("{ArrowLeft}{Escape}");
  await expect.element(button("Undo")).toBeDisabled();
  await userEvent.keyboard("{ArrowRight}{Enter}");
  await button("Undo").click();
  await expect.element(button("Prepare PNG")).toBeDisabled();
  await button("Redo").click();
  await button("Prepare PNG").click();
  await expect.poll(() => dimensions()).toEqual([240, 120, "image/png"]);
  const image = await createImageBitmap(await download());
  const context = document.createElement("canvas").getContext("2d")!;
  context.drawImage(image, 0, 0);
  image.close();
  const pixel = (x: number) =>
    Array.from(context.getImageData(x, 60, 1, 1).data);
  expect(pixel(120)).toEqual([0, 0, 0, 255]);
  expect(pixel(10)).toEqual([238, 34, 34, 255]);
  await button("Undo").click();
  expect(links()).toHaveLength(0);
});

it("requires a watermark on every image and invalidates old downloads after editing", async () => {
  mount(<WatermarkTool {...props} />);
  select(await photo(), await photo("second.png", 180));
  const text = page.getByRole("textbox", { name: "Text", exact: true });
  await text.fill("Studio");
  await expect.element(button("Prepare PNG")).toBeDisabled();
  await page.getByRole("radio", { name: "Top left" }).click();
  await button("Apply to all").click();
  await page.getByRole("radio", { name: /second\.png/ }).click();
  await expect.element(text).toHaveValue("Studio");
  await button("Prepare PNG").click();
  await expect.poll(() => links().length).toBe(2);
  expect(await dimensions()).toEqual([240, 120, "image/png"]);
  expect(await dimensions(1)).toEqual([180, 120, "image/png"]);
  await button("Repeat").click();
  await expect
    .element(page.getByRole("radio", { name: "Top left" }))
    .toBeDisabled();
  expect(links()).toHaveLength(0);
  await button("Undo").click();
  await expect
    .element(button("Repeat"))
    .toHaveAttribute("aria-pressed", "false");
});

it("keeps the verified PNG on invalid replacement", async () => {
  mount(<PhotoExportTool {...props} privacy />);
  select(await photo());
  await button("Remove EXIF").click();
  await expect.poll(() => dimensions()).toEqual([240, 120, "image/png"]);
  const verified = links()[0].href;
  select(new File(["invalid"], "invalid.png", { type: "image/png" }));
  await expect.element(page.getByRole("alert")).toBeVisible();
  expect(links()[0].href).toBe(verified);
});

it("reorders PDF pages, preserves the file on cancel and regenerates it on removal", async () => {
  mount(<ImagesTool {...props} />);
  select(await photo(), await photo("portrait.png", 120, 240));
  async function orientations() {
    const pdf = await PDFDocument.load(await (await download()).arrayBuffer());
    return pdf
      .getPages()
      .map((p) => (p.getWidth() > p.getHeight() ? "wide" : "tall"));
  }
  await expect.poll(orientations).toEqual(["wide", "tall"]);
  await button("Move down · Page 1").click();
  await expect.poll(orientations).toEqual(["tall", "wide"]);
  const previous = links()[0].href;
  await button("Clear all").click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Cancel" }).click();
  expect(links()[0].href).toBe(previous);
  await button("Remove · Page 1").click();
  await dialog.getByRole("button", { name: "Remove", exact: true }).click();
  await expect.poll(orientations).toEqual(["wide"]);
});
