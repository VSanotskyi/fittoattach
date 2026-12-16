"use client";
import { FilePickerButton } from "./file-picker-button";
import { ToolHeading, ToolMain } from "./tool-main";
import { useState, useRef, useEffect, type ReactNode } from "react";
import { Download, FileText, Fullscreen, FileDown, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { pdfByteLimit } from "@/lib/pdf-pages";
import type { Mode, compressPdf } from "@/lib/compress-pdf";
import { Choice } from "./choice";
import { PdfPreview } from "./pdf-preview";
import { HasLocalFiles } from "./workspace-link";
import { formatSize } from "./format-size";
import { compressCopy } from "./compress-copy";
import { imagesCopy } from "./images-copy";
import { pdfLabels } from "./pdf-labels";
import type { Locale } from "./locales";
import type { Dictionary } from "./dictionaries";

type Output = Awaited<ReturnType<typeof compressPdf>>;
export function CompressTool({
  locale,
  text,
  header,
  help,
  children,
}: {
  locale: Locale;
  text: Dictionary["photo"];
  header: ReactNode;
  help: ReactNode;
  children: ReactNode;
}) {
  const t = compressCopy[locale],
    pdf = pdfLabels[locale],
    labels = imagesCopy[locale];
  const picker = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File>();
  const [mode, setMode] = useState<Mode>("balanced");
  const [output, setOutput] = useState<Output>();
  const [selectionError, setSelectionError] =
    useState<Extract<Output, string>>();
  const [busy, setBusy] = useState(false);
  const controller = useRef<AbortController | null>(null);
  const [url, setUrl] = useState("");
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );
  function clear() {
    controller.current?.abort();
    setSelectionError(undefined);
    setUrl("");
    setBusy(false);
    setOutput(undefined);
  }
  useEffect(
    () => () => {
      controller.current?.abort();
    },
    [],
  );
  function cancel() {
    controller.current?.abort();
    setBusy(false);
  }
  async function choose(next: File) {
    if (next.size > pdfByteLimit) {
      setSelectionError("large");
      return;
    }
    // Keep a usable file and its download until its replacement has passed validation.
    if (file && typeof output !== "string") {
      const job = new AbortController();
      controller.current = job;
      setBusy(true);
      setSelectionError(undefined);
      try {
        const { replacementError } = await import("@/lib/pdf-edit");
        const error = await replacementError(next, job.signal);
        if (job.signal.aborted) return;
        // Compression preserves the source form, unlike copying pages.
        if (error && error !== "form") {
          setSelectionError(error);
          return;
        }
      } catch {
        if (!job.signal.aborted) setSelectionError("invalid");
        return;
      } finally {
        if (!job.signal.aborted) setBusy(false);
      }
    }
    clear();
    setFile(next);
  }
  async function run(source: File) {
    clear();
    const job = new AbortController();
    controller.current = job;
    setBusy(true);
    try {
      const { compressPdf } = await import("@/lib/compress-pdf");
      job.signal.throwIfAborted();
      const value = await compressPdf(source, mode, job.signal);
      if (job.signal.aborted) return;
      if (typeof value !== "string") setUrl(URL.createObjectURL(value.file));
      setOutput(value);
    } catch {
      if (!job.signal.aborted) setOutput("invalid");
    } finally {
      if (!job.signal.aborted) setBusy(false);
    }
  }
  return (
    <>
      <HasLocalFiles value={!!file}>{header}</HasLocalFiles>
      <ToolMain>
        <ToolHeading
          title={t.title}
          description={t.description}
          active={!!file}
        />
        <Card className="mt-8 gap-5 p-4 sm:p-6">
          <Input
            type="file"
            hidden
            ref={picker}
            accept="application/pdf,.pdf"
            onChange={(e) => {
              const next = e.target.files?.[0];
              e.target.value = "";
              if (next) void choose(next);
            }}
          />
          <p className="text-sm text-muted-foreground">{t.hint}</p>
          {file && (
            <div className="flex items-center gap-3">
              <FileText className="size-6 shrink-0" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="font-medium wrap-anywhere">{file.name}</p>
                <p className="text-sm tabular-nums">
                  {formatSize(file.size, locale)}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon-touch"
                aria-label={labels.remove}
                onClick={() => {
                  clear();
                  setFile(undefined);
                }}
              >
                <X />
              </Button>
            </div>
          )}
          {file && (
            <Choice<Mode>
              label={t.mode}
              options={{
                balanced: t.balanced,
                lossless: t.lossless,
                strong: t.strong,
              }}
              value={mode}
              change={(v) => {
                clear();
                setMode(v);
              }}
            />
          )}
          {selectionError ? (
            <p role="alert">{{ ...pdf, ...t }[selectionError]}</p>
          ) : (
            typeof output === "string" && (
              <p role="alert">{{ ...pdf, ...t }[output]}</p>
            )
          )}
          {file && output && typeof output !== "string" && (
            <div className="grid gap-4">
              <p role="status" className="font-semibold tabular-nums">
                {formatSize(file.size, locale)} →{" "}
                {formatSize(output.file.size, locale)} (−
                {formatSize(file.size - output.file.size, locale)})
              </p>
              <div className="flex flex-wrap gap-2">
                <Button asChild size="touch">
                  <a download={output.file.name} href={url}>
                    <Download data-icon="inline-start" />
                    {labels.save}
                  </a>
                </Button>
                <PdfPreview
                  source={output}
                  label={labels.preview}
                  locale={locale}
                  text={text}
                >
                  <Button size="touch" variant="outline">
                    <Fullscreen data-icon="inline-start" />
                    {labels.preview}
                  </Button>
                </PdfPreview>
              </div>
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2">
            {busy ? (
              <>
                <span role="status">{pdf.processing}</span>
                <Button variant="outline" size="touch" onClick={cancel}>
                  {text.cancel}
                </Button>
              </>
            ) : (
              <>
                {file && (!output || typeof output === "string") && (
                  <Button size="touch" onClick={() => run(file)}>
                    <FileDown data-icon="inline-start" />
                    {t.menu}
                  </Button>
                )}
                <FilePickerButton
                  hasFiles={Boolean(file)}
                  onClick={() => picker.current?.click()}
                >
                  <FileText data-icon="inline-start" />
                  {pdf.choose}
                </FilePickerButton>
              </>
            )}
          </div>
        </Card>
        {file ? help : children}
      </ToolMain>
    </>
  );
}
