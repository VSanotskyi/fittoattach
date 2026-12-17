import { expect, it, onTestFinished, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { OfflineTools } from "@/app/_localized/offline-tools";
import { offlineCopy } from "@/app/_localized/offline-copy";
import { requestOffline } from "@/app/_localized/offline-client";
import { button, mount, props } from "./editor-helpers";

vi.mock("@/app/_localized/offline-client", () => ({ requestOffline: vi.fn() }));

it("keeps the offline panel open when Escape arrives as the confirmation gains focus", async () => {
  const copy = {
    ...offlineCopy.en,
    cancel: props.text.cancel,
    background: "Remove background",
    language: "Text language",
    ocr: "Extract text",
  };
  vi.mocked(requestOffline).mockResolvedValue({
    failed: false,
    status: {
      saved: true,
      remaining: { en: 0, background: 100, "ocr-en": 100 },
    },
  });
  mount(<OfflineTools locale="en" copy={copy} />);
  await button(copy.title).click();
  const panel = page.getByRole("dialog", { name: copy.title });
  const remove = panel.getByRole("button", { name: copy.remove });
  await expect.element(remove).toBeEnabled();

  // Dispatch on the first focus, before the nested dialog finishes mounting.
  let escaped = false;
  function cancelImmediately(event: FocusEvent) {
    const target = event.target;
    if (
      !(target instanceof HTMLButtonElement) ||
      target.textContent !== copy.cancel
    )
      return;
    escaped = true;
    target.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true,
        cancelable: true,
      }),
    );
  }
  document.addEventListener("focusin", cancelImmediately);
  onTestFinished(() =>
    document.removeEventListener("focusin", cancelImmediately),
  );
  await remove.click();
  await expect.poll(() => escaped).toBe(true);
  await expect.element(remove).toHaveFocus();
  await expect
    .element(page.getByRole("dialog", { name: copy.confirm }))
    .not.toBeInTheDocument();
  expect(requestOffline).toHaveBeenCalledExactlyOnceWith(
    { action: "status", locale: "en" },
    expect.any(AbortSignal),
    expect.any(Function),
  );
  await userEvent.keyboard("{Escape}");
  await expect.element(button(copy.title)).toHaveFocus();
});
