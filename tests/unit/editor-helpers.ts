import type { ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { onTestFinished } from "vitest";
import { page } from "vitest/browser";
import { dictionaries } from "@/app/_localized/dictionaries";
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

export { props, mount, select, button, links, download };
