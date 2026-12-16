import { organizerLabels } from "@/app/_localized/organize-copy";
import { expect, it, vi, afterEach } from "vitest";
import { userEvent, page } from "vitest/browser";
import { PDFDocument } from "pdf-lib";
import type { PDFDocumentProxy } from "pdfjs-dist";
import {
  props,
  mount,
  select,
  button,
  links,
  download,
} from "./editor-helpers";
import { PdfActionTool } from "@/app/_localized/pdf-action-tool";
import { MergeTool } from "@/app/_localized/merge-tool";
import { CompressTool } from "@/app/_localized/compress-tool";
import { pdfActions } from "@/app/_localized/pdf-actions-copy";
import { openPdf, pdfByteLimit } from "@/lib/pdf-pages";

vi.mock("@/lib/pdf-pages", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/pdf-pages")>()),
  openPdf: vi.fn(),
}));
const copy = pdfActions.en;
const mockOpen = vi.mocked(openPdf);
afterEach(() => {
  mockOpen.mockReset();
  vi.restoreAllMocks();
});
async function sample(count = 3) {
  const doc = await PDFDocument.create();
  for (let i = 1; i <= count; i++) doc.addPage([200 + i, 300]);
  return new File([(await doc.save()).slice()], "example.pdf", {
    type: "application/pdf",
  });
}
function preview(numPages = 3) {
  const destroy = vi.fn();
  const pdf = {
    numPages,
    loadingTask: { destroy },
    getPage: async () => ({
      getViewport: () => ({
        width: 200,
        height: 300,
        viewBox: [0, 0, 200, 300],
        rotation: 0,
      }),
      rotate: 0,
      render: () => ({ promise: Promise.resolve() }),
      cleanup: vi.fn(),
    }),
  } as unknown as PDFDocumentProxy;
  mockOpen.mockResolvedValueOnce(pdf);
  return destroy;
}
it("previews groups, downloads real parts, rejects invalid replacements and revokes stale URLs", async () => {
  mount(<PdfActionTool {...props} task="split-pdf" copy={copy} />);
  const file = await sample();
  const destroy = preview();
  select(file);
  const input = page.getByRole("textbox");
  await input.fill("1-2,2");
  expect(destroy).toHaveBeenCalledOnce();
  await expect
    .element(page.getByRole("alert"))
    .toHaveTextContent(copy["split-pdf"].invalid);
  await input.fill("1-2,3");
  await button(copy.prepare).click();
  await expect.poll(() => links().length).toBe(2);
  expect(
    (
      await PDFDocument.load(await (await download()).arrayBuffer())
    ).getPageCount(),
  ).toBe(2);
  const url = links()[0].href;
  select(new File(["bad"], "broken.pdf"));
  await expect
    .element(page.getByRole("alert"))
    .toHaveTextContent("Cannot read this PDF. Try another file.");
  expect(links()[0].href).toBe(url);
  preview();
  select(file);
  await expect.element(button("Cancel")).toHaveFocus();
  await userEvent.keyboard("{Escape}");
  await expect.element(button("Choose PDF")).toHaveFocus();
  expect(links()[0].href).toBe(url);
  const revoke = vi.spyOn(URL, "revokeObjectURL");
  await button(copy["split-pdf"].each).click();
  await expect.poll(() => links().length).toBe(0);
  expect(revoke).toHaveBeenCalledWith(url);
  preview(1);
  select(await sample(1));
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /Replace/ })
    .click();
  await expect.element(input).toHaveValue("1");
});
it("handles PDF limits, password errors, cancellation and a late failed read after retry", async () => {
  mount(<PdfActionTool {...props} task="split-pdf" copy={copy} />);
  const file = await sample();
  const large = new File(["a"], "large.pdf");
  Object.defineProperty(large, "size", { value: pdfByteLimit + 1 });
  select(large);
  const alert = page.getByRole("alert");
  await expect
    .element(alert)
    .toHaveTextContent("Up to 20 pages and 32 MiB in total.");
  expect(mockOpen).not.toHaveBeenCalled();
  const destroy = preview(21);
  select(file);
  await expect.poll(() => destroy.mock.calls.length).toBe(1);
  await expect
    .element(alert)
    .toHaveTextContent("Up to 20 pages and 32 MiB in total.");
  mockOpen.mockRejectedValueOnce(
    Object.assign(Error(), { name: "PasswordException" }),
  );
  select(file);
  await expect
    .element(alert)
    .toHaveTextContent("Open the PDF without a password and try again.");
  const late = Promise.withResolvers<PDFDocumentProxy>();
  mockOpen.mockReturnValueOnce(late.promise);
  select(file);
  await button("Cancel").click();
  expect(mockOpen.mock.calls.at(-1)![1].aborted).toBe(true);
  preview();
  select(file);
  await expect.element(page.getByRole("textbox")).toHaveValue("1, 2, 3");
  late.reject(Error());
  await button(copy.prepare).click();
  await expect.poll(() => links().length).toBe(3);
  await expect.element(alert).not.toBeInTheDocument();
});
it("supports drawing, undo and positioning with a keyboard and invalidates the previous copy", async () => {
  mount(<PdfActionTool {...props} task="sign-pdf" copy={copy} />);
  const file = await sample();
  preview();
  select(file);
  const t = copy["sign-pdf"];
  const pad = page.getByRole("application", { name: t.pad });
  await expect.element(pad).toBeVisible();
  (pad.element() as SVGSVGElement).focus();
  await userEvent.keyboard(" {ArrowRight}{ArrowDown} ");
  await button("Undo").click();
  await expect.element(button(t.place)).toBeDisabled();
  (pad.element() as SVGSVGElement).focus();
  await userEvent.keyboard(" {Shift>}{ArrowRight}{ArrowUp}{/Shift} ");
  preview();
  await button("Next").click();
  await expect.element(page.getByText("Page 2 / 3")).toBeVisible();
  preview();
  await button("Previous").click();
  await button(t.place).click();
  await button(t.undo).click();
  await button(t.place).click();
  const stamp = page.getByRole("application", { name: t.move });
  (stamp.element() as HTMLElement).focus();
  await userEvent.keyboard("{ArrowLeft}");
  const slider = page.getByRole("slider");
  (slider.element() as HTMLElement).focus();
  await userEvent.keyboard("{ArrowRight}");
  await expect.element(slider).toHaveAttribute("aria-valuenow", "41");
  await button(copy.prepare).click();
  await expect.poll(() => links().length).toBe(1);
  const result = await download();
  expect(result.type).toBe("application/pdf");
  const doc = await PDFDocument.load(await result.arrayBuffer());
  expect(doc.getPage(0).node.Contents()).toBeDefined();
  expect(doc.getPage(1).node.Contents()).toBeUndefined();
  await button(t.undo).click();
  expect(links()).toHaveLength(0);
});
it.each([
  ["merge", MergeTool],
  ["compress", CompressTool],
] as const)("announces PDF processing during %s", async (name, Editor) => {
  mount(<Editor {...props} />);
  const file = await sample();
  mockOpen.mockReturnValueOnce(new Promise(() => {}));
  const pending = Promise.withResolvers<ArrayBuffer>();
  vi.spyOn(file, "arrayBuffer").mockReturnValue(pending.promise);
  select(file);
  if (name === "compress") await button("Compress PDF").click();
  await expect.element(page.getByText("Processing PDF…")).toBeVisible();
  await button("Cancel").click();
  pending.resolve(new ArrayBuffer(0));
});
it("keeps a selected PDF when its replacement exceeds the byte limit", async () => {
  mount(<CompressTool {...props} />);
  select(await sample());
  await expect.element(button("Compress PDF")).toBeVisible();
  const large = new File(["x"], "large.pdf");
  Object.defineProperty(large, "size", { value: pdfByteLimit + 1 });
  select(large);
  await expect.element(page.getByRole("alert")).toBeVisible();
  expect(document.body.textContent).toContain("example.pdf");
});
it("validates a replacement before discarding the current compression input", async () => {
  mount(<CompressTool {...props} />);
  select(await sample());
  await expect.element(button("Compress PDF")).toBeVisible();
  select(new File(["broken"], "invalid.pdf"));
  await expect
    .element(page.getByRole("alert"))
    .toHaveTextContent("Cannot read this PDF. Try another file.");
  expect(document.body.textContent).toContain("example.pdf");
  select(new File([await sample(2)], "replacement.pdf"));
  await expect.element(page.getByText("replacement.pdf")).toBeVisible();
  await expect.element(page.getByRole("alert")).not.toBeInTheDocument();
});

it("organizes a single PDF with reversible page edits, invalidation and safe replacement", async () => {
  mount(<MergeTool {...props} organize={organizerLabels("en")} />);
  const rows = () => Array.from(document.querySelectorAll("li[data-page]"));
  const doc = await sample();
  const destroy = preview();
  select(doc);
  await expect.poll(() => rows().length).toBe(3);
  expect(destroy).toHaveBeenCalledOnce();
  await button("Move down · Page 1").click();
  await button("Rotate 90° · Page 1").click();
  await button("Remove · Page 2").click();
  expect(rows()).toHaveLength(2);
  await expect.element(button("Preview PDF · Page 2")).toHaveFocus();
  await button("Undo").click();
  expect(rows()).toHaveLength(3);
  await button("Redo").click();
  await button("Prepare PDF").click();
  await expect.poll(() => links().length).toBe(1);
  const file = await download();
  expect(file.type).toBe("application/pdf");
  expect(links()[0].download).toBe("organized.pdf");
  const output = await PDFDocument.load(await file.arrayBuffer());
  expect(
    output.getPages().map((p) => [p.getWidth(), p.getRotation().angle]),
  ).toEqual([
    [202, 90],
    [203, 0],
  ]);
  const url = links()[0].href;
  select(new File(["bad"], "bad.pdf"));
  await expect.element(page.getByRole("alert")).toBeVisible();
  expect(links()[0].href).toBe(url);
  preview(1);
  select(await sample(1));
  await expect.element(button("Cancel")).toHaveFocus();
  await userEvent.keyboard("{Escape}");
  await expect.element(button("Choose PDF")).toHaveFocus();
  expect(links()[0].href).toBe(url);
  await button("Clear all").click();
  expect(rows()).toHaveLength(0);
  await expect.element(button("Undo")).toHaveFocus();
  expect(links()).toHaveLength(0);
  await button("Undo").click();
  expect(rows()).toHaveLength(2);
  preview(1);
  select(await sample(1));
  await button("Replace PDF").click();
  await expect.poll(() => rows().length).toBe(1);
  await expect.element(button("Undo")).not.toBeInTheDocument();
});
it("cancels organization without applying a stale replacement", async () => {
  mount(<MergeTool {...props} organize={organizerLabels("en")} />);
  const slow = await sample();
  const pending = Promise.withResolvers<ArrayBuffer>();
  vi.spyOn(slow, "arrayBuffer").mockReturnValue(pending.promise);
  select(slow);
  await button("Cancel").click();
  preview(1);
  select(await sample(1));
  await expect.element(button("Prepare PDF")).toBeVisible();
  pending.resolve(new ArrayBuffer(0));
  await button("Prepare PDF").click();
  await expect.poll(() => links().length).toBe(1);
  expect(
    (
      await PDFDocument.load(await (await download()).arrayBuffer())
    ).getPageCount(),
  ).toBe(1);
  await expect.element(page.getByRole("alert")).not.toBeInTheDocument();
});
