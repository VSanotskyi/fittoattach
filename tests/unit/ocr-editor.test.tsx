import { afterEach, expect, it, vi } from "vitest";
import { page } from "vitest/browser";
import { checkSource, recognize } from "@/lib/ocr";
import { OcrTool } from "@/app/_localized/ocr-tool";
import { ocrCopy } from "@/app/_localized/ocr-copy";
import {
  props,
  mount,
  button,
  select,
  links,
  download,
} from "./editor-helpers";

vi.mock("@/lib/ocr", () => ({ checkSource: vi.fn(), recognize: vi.fn() }));
const t = ocrCopy.en;
const file = new File(["synthetic"], "test.png");
const source = { file, kind: "photo", count: 1 } as const;
const textbox = () => page.getByRole("textbox", { name: t.result });

afterEach(() => {
  vi.resetAllMocks();
  vi.restoreAllMocks();
});

async function openEditor() {
  vi.mocked(checkSource).mockResolvedValue(source);
  mount(<OcrTool {...props} copy={t} />);
  select(file);
  await expect.element(button(t.start)).toBeEnabled();
}

it("ignores late completions after cancellation and retries empty output", async () => {
  const stalled = Promise.withResolvers<string>();
  vi.mocked(recognize)
    .mockReturnValueOnce(stalled.promise)
    .mockResolvedValueOnce("")
    .mockResolvedValueOnce("Review");
  await openEditor();
  await button(t.start).click();
  await button(props.text.cancel).click();
  expect(vi.mocked(recognize).mock.calls[0][2].aborted).toBe(true);
  await button(t.start).click();
  await expect.element(page.getByRole("alert")).toHaveTextContent(t.empty);
  stalled.resolve("Stale");
  await button(t.start).click();
  await expect.element(textbox()).toHaveValue("Review");
  expect((await download()).type).toBe("text/plain;charset=utf-8");
});

it("preserves edited text across a failed retry, revokes old links and confirms replacement", async () => {
  const revoke = vi.spyOn(URL, "revokeObjectURL");
  vi.mocked(recognize)
    .mockResolvedValueOnce("Draft")
    .mockRejectedValueOnce(new Error());
  await openEditor();
  await button(t.start).click();
  await expect.poll(() => links()[0]?.href).toMatch(/^blob:/);
  const previous = links()[0].href;
  await textbox().fill("Checked текст");
  await expect.poll(() => revoke).toHaveBeenCalledWith(previous);
  expect(await (await download()).text()).toBe("Checked текст");
  await button(t.start).click();
  await button(t.confirm).click();
  await expect.element(page.getByRole("alert")).toHaveTextContent(t.failed);
  await expect.element(textbox()).toHaveValue("Checked текст");
  vi.spyOn(navigator.clipboard, "writeText").mockRejectedValueOnce(
    new Error("Denied"),
  );
  await button(t.copy).click();
  await expect.element(page.getByText(t.clipboard)).toBeVisible();
  select(file);
  await button(t.confirm).click();
  await expect.element(textbox()).not.toBeInTheDocument();
  expect(links()).toHaveLength(0);
});
