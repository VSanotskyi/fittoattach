import { IdPhotoTool } from "@/app/_localized/id-photo-tool";
import { idPhotoCopy } from "@/app/_localized/id-photo-copy";
import { PDFDocument } from "pdf-lib";
import {
  props,
  mount,
  select,
  button,
  links,
  download,
} from "./editor-helpers";
import { expect, it, vi, onTestFinished } from "vitest";
import { page, userEvent } from "vitest/browser";
import { resizeCopy } from "@/app/_localized/resize-copy";
import { PhotoTool } from "@/app/_localized/photo-tool";
import { BlurTool } from "@/app/_localized/blur-tool";
import { WatermarkTool } from "@/app/_localized/watermark-tool";
import { ImagesTool } from "@/app/_localized/images-tool";
import { PhotoExportTool } from "@/app/_localized/photo-export-tool";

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
      resizing={resizeCopy.en}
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

it("keeps an ID portrait cropped to exact pixels and preserves a good file on invalid replacement", async () => {
  const t = idPhotoCopy.en;
  mount(<IdPhotoTool {...props} copy={t} />);
  select(await photo());
  await button(t.prepare).click();
  await expect.poll(() => links().length).toBe(1);
  expect(await dimensions()).toEqual([600, 600, "image/jpeg"]);
  expect((await download()).size).toBeLessThanOrEqual(200000);
  const first = links()[0].href;
  select(new File(["invalid"], "bad.jpg"));
  await expect.element(page.getByRole("alert")).toBeVisible();
  expect(links()[0].href).toBe(first);
  select(await photo("new.png"));
  await expect.element(button("Cancel")).toHaveFocus();
  await userEvent.keyboard("{Escape}");
  await expect.element(button(props.text.choose)).toHaveFocus();
  expect(links()[0].href).toBe(first);
  await button(t.guide).click();
  expect(links()[0].href).toBe(first);
  const surface = page.getByRole("application", { name: t.move });
  (surface.element() as HTMLElement).focus();
  await userEvent.keyboard("{Shift>}{ArrowLeft}{/Shift}");
  expect(links()).toHaveLength(0);
});
it("checks the exact file limit and allows a retry", async () => {
  const t = idPhotoCopy.en;
  mount(<IdPhotoTool {...props} copy={t} />);
  select(await photo());
  const kb = page.getByRole("textbox", { name: /Size limit/ });
  await kb.fill("0");
  await expect.element(page.getByRole("alert")).toHaveTextContent(t.invalid);
  await expect.element(button(t.prepare)).not.toBeInTheDocument();
  await kb.fill("1");
  await button(t.prepare).click();
  await expect
    .element(page.getByRole("alert"))
    .toHaveTextContent("This photo could not fit within 1 KB.");
  expect(links()).toHaveLength(0);
  await kb.fill("100");
  await button(t.prepare).click();
  await expect.poll(() => links().length).toBe(1);
  expect(await dimensions()).toEqual([600, 600, "image/jpeg"]);
  await button("Reset").click();
});
it("exports custom ID dimensions and discards the output after replacement", async () => {
  const t = idPhotoCopy.en;
  mount(<IdPhotoTool {...props} copy={t} />);
  select(await photo());
  const dimensionsChoice = page.getByRole("combobox", { name: t.dimensions });
  await expect.element(dimensionsChoice).toBeVisible();
  (dimensionsChoice.element() as HTMLElement).focus();
  await userEvent.keyboard("{ArrowDown}{End}{Enter}");
  await page.getByRole("textbox", { name: /Width/ }).fill("4001");
  await expect.element(button(t.prepare)).not.toBeInTheDocument();
  await page.getByRole("textbox", { name: /Width/ }).fill("320");
  await page.getByRole("textbox", { name: /Height/ }).fill("420");
  await button(t.prepare).click();
  await expect.poll(() => links().length).toBe(1);
  expect(await dimensions()).toEqual([320, 420, "image/jpeg"]);
  select(await photo("new.png"));
  await button(t.confirm).click();
  await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
  expect(links()).toHaveLength(0);
});
it("requires explicit white background approval before exporting a transparent ID photo", async () => {
  const t = idPhotoCopy.en;
  mount(<IdPhotoTool {...props} copy={t} />);
  const canvas = document.createElement("canvas");
  const blob = await new Promise<Blob>((resolve) =>
    canvas.toBlob((b) => resolve(b!)),
  );
  select(new File([blob], "transparent.png", { type: "image/png" }));
  await button(t.prepare).click();
  await expect.element(button(props.text.confirm)).toBeVisible();
  expect(links()).toHaveLength(0);
  await button(props.text.cancel).click();
  await button(t.prepare).click();
  await button(props.text.confirm).click();
  await expect.poll(() => links().length).toBe(1);
  expect(await dimensions()).toEqual([600, 600, "image/jpeg"]);
});

it("ignores a late ID photo after cancellation and releases the previous download", async () => {
  const copy = idPhotoCopy.en;
  mount(<IdPhotoTool {...props} copy={copy} />);
  const slow = await photo();
  const data = await slow.arrayBuffer();
  const pending = Promise.withResolvers<ArrayBuffer>();
  vi.spyOn(slow, "arrayBuffer").mockReturnValue(pending.promise);
  select(slow);
  await button(props.text.cancel).click();
  select(await photo("new.png"));
  await expect.element(button(copy.prepare)).toBeVisible();
  const close = vi.spyOn(ImageBitmap.prototype, "close");
  const revoke = vi.spyOn(URL, "revokeObjectURL");
  onTestFinished(() => {
    close.mockRestore();
    revoke.mockRestore();
  });
  pending.resolve(data);
  await expect.poll(() => close.mock.calls.length).toBe(1);
  await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
  await button(copy.prepare).click();
  await expect.poll(() => links().length).toBe(1);
  const href = links()[0].href;
  await page.getByRole("textbox", { name: /Size limit/ }).fill("300");
  await expect.poll(() => revoke.mock.calls).toContainEqual([href]);
});
