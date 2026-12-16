"use client";
import { FilePickerButton } from "./file-picker-button";
import { ToolMain } from "./tool-main";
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
        <div className="border-l-4 border-primary pl-5 sm:pl-8">
          <h1 className="max-w-2xl text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl">
            {t.title}
          </h1>
          {!file && (
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-foreground/80">
              {t.description}
            </p>
          )}
        </div>
        <Card className="mt-8 gap-5 p-4 sm:p-6">
          <Input
            type="file"
            hidden
            ref={picker}
            accept="application/pdf,.pdf"
            onChange={(e) => {
              const next = e.target.files?.[0];
              e.target.value = "";
              if (!next) return;
              clear();
              if (next.size > pdfByteLimit) {
                setFile(undefined);
                setOutput("large");
              } else setFile(next);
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
          {typeof output === "string" && (
            <p role="alert">{{ ...pdf, ...t }[output]}</p>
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
                <span role="status">{text.processing}</span>
                <Button variant="outline" size="touch" onClick={clear}>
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
