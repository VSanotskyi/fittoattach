"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Copy, Download, FilePlus2, ScanText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  checkSource,
  recognize,
  type OcrSource,
  type PdfTextMode,
} from "@/lib/ocr";
import { recognitionPack } from "@/lib/ocr/engine";
import { Choice } from "./choice";
import { ConfirmReplacement } from "./confirm-replacement";
import type { Dictionary } from "./dictionaries";
import { FilePickerButton } from "./file-picker-button";
import { formatSize } from "./format-size";
import { locales, type Locale } from "./locales";
import { mergeCopy } from "./merge-copy";
import type { ocrCopy } from "./ocr-copy";
import { pdfLabels } from "./pdf-labels";
import { ToolHeading, ToolMain } from "./tool-main";
import { HasLocalFiles } from "./workspace-link";

const recognitionLanguages = {
  ...locales,
  uk: locales.uk + " + " + locales.en,
};

type Result = { value: string; language: Locale };
type OcrCopy = (typeof ocrCopy)[Locale];

function TextResult({
  result,
  copy,
  change,
}: {
  result: Result;
  copy: OcrCopy;
  change: (next: Result) => void;
}) {
  const link = useRef<HTMLAnchorElement>(null);
  const [feedback, setFeedback] = useState<{
    result: Result;
    message: string;
  }>();
  const { value } = result;
  useEffect(() => {
    if (!link.current) return;
    const url = URL.createObjectURL(
      new Blob([value], { type: "text/plain;charset=utf-8" }),
    );
    link.current.href = url;
    return () => URL.revokeObjectURL(url);
  }, [value]);

  async function copyText() {
    try {
      await navigator.clipboard.writeText(value);
      setFeedback({ result, message: copy.copied });
    } catch {
      setFeedback({ result, message: copy.clipboard });
    }
  }

  return (
    <>
      <label className="grid min-w-0 gap-2 font-medium">
        {copy.result}
        <textarea
          className="min-h-56 w-full rounded-lg border border-input bg-transparent p-3 text-base font-normal focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          lang={result.language}
          translate="no"
          spellCheck={false}
          autoCorrect="off"
          value={value}
          onChange={(event) => change({ ...result, value: event.target.value })}
        />
      </label>
      <div className="flex flex-wrap items-center gap-2">
        {value.trim() && (
          <Button size="touch" asChild>
            <a ref={link} download="text.txt">
              <Download data-icon="inline-start" />
              {copy.save}
            </a>
          </Button>
        )}
        <Button
          size="touch"
          variant="outline"
          onClick={copyText}
          disabled={!value.trim()}
        >
          <Copy data-icon="inline-start" />
          {copy.copy}
        </Button>
        <span role="status">
          {feedback?.result === result && feedback.message}
        </span>
      </div>
    </>
  );
}

export function OcrTool({
  locale,
  copy,
  text,
  children,
  header,
  help,
}: {
  locale: Locale;
  copy: OcrCopy;
  text: Dictionary["photo"];
  children: ReactNode;
  header: ReactNode;
  help: ReactNode;
}) {
  const pdf = pdfLabels[locale];
  const [source, setSource] = useState<OcrSource>();
  const [pending, setPending] = useState<OcrSource | "rerun">();
  const [language, setLanguage] = useState(locale);
  const [pdfMode, setPdfMode] = useState<PdfTextMode>("auto");
  const [result, setResult] = useState<Result>();
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const picker = useRef<HTMLButtonElement>(null);
  const start = useRef<HTMLButtonElement>(null);
  const job = useRef<AbortController | null>(null);
  const busy = !!status;
  useEffect(() => () => job.current?.abort(), []);

  function replace(next: OcrSource) {
    setSource(next);
    setPdfMode("auto");
    setResult(undefined);
  }
  function cancel() {
    job.current?.abort();
    job.current = null;
    setStatus("");
  }
  async function run(file?: File) {
    if (job.current) return;
    const controller = new AbortController();
    const { signal } = controller;
    job.current = controller;
    setError("");
    setStatus(file ? copy.checking : copy.loading);
    try {
      if (file) {
        const next = await checkSource(file, signal);
        if (signal.aborted) return;
        if (typeof next === "string") {
          const messages = {
            invalid: copy.invalid,
            large: text.errors.inputTooLarge,
            locked: pdf.locked,
            pages: mergeCopy[locale].limit,
          };
          setError(messages[next]);
        } else if (result?.value) setPending(next);
        else replace(next);
      } else if (source) {
        const value = await recognize(
          source,
          language,
          signal,
          (page) => {
            if (!signal.aborted)
              setStatus(`${pdf.page} ${page} / ${source.count}`);
          },
          pdfMode,
        );
        if (signal.aborted) return;
        if (value) setResult({ value, language });
        else setError(copy.empty);
      }
    } catch {
      if (!signal.aborted) setError(file ? copy.invalid : copy.failed);
    } finally {
      if (!signal.aborted) {
        job.current = null;
        setStatus("");
      }
    }
  }

  return (
    <>
      <HasLocalFiles value={busy || !!source}>{header}</HasLocalFiles>
      <ToolMain>
        <ToolHeading
          title={copy.title}
          description={copy.description}
          active={!!source}
        />
        <Card className="mt-8 gap-4 p-4 sm:p-6">
          <Input
            hidden
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf,.pdf"
            ref={input}
            disabled={busy}
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void run(file);
            }}
          />
          <p className="text-sm text-muted-foreground">
            JPG, PNG, WebP (≤ <span className="whitespace-nowrap">16 MP</span>)
            / PDF (≤ <span className="whitespace-nowrap">{copy.pages}</span>), ≤{" "}
            <span className="whitespace-nowrap">32 MiB</span>
          </p>
          <FilePickerButton
            className="w-fit"
            ref={picker}
            hasFiles={!!source}
            disabled={busy}
            onClick={() => input.current?.click()}
          >
            <FilePlus2 data-icon="inline-start" />
            {copy.choose}
          </FilePickerButton>
          <ConfirmReplacement
            open={!!pending}
            opener={pending === "rerun" ? start : picker}
            title={copy.replace}
            confirm={copy.confirm}
            cancel={text.cancel}
            dismiss={() => setPending(undefined)}
            accept={() => {
              if (pending === "rerun") void run();
              else if (pending) replace(pending);
            }}
          />
          {source && (
            <>
              <p className="min-w-0 wrap-anywhere font-medium" translate="no">
                {source.file.name}{" "}
                <span className="whitespace-nowrap font-normal text-muted-foreground">
                  {formatSize(source.file.size, locale)}
                </span>
              </p>
              <fieldset disabled={busy} className="grid min-w-0 gap-3">
                {source.kind === "pdf" && (
                  <>
                    <Choice<PdfTextMode>
                      label={copy.pdfMode}
                      value={pdfMode}
                      options={{ auto: copy.auto, scan: copy.scan }}
                      change={(mode) => {
                        setPdfMode(mode);
                        setError("");
                      }}
                    />
                    {pdfMode === "auto" && (
                      <p className="text-sm text-muted-foreground">
                        {copy.pdfHint}
                      </p>
                    )}
                  </>
                )}
                <Choice<Locale>
                  label={copy.language}
                  value={language}
                  options={recognitionLanguages}
                  change={(v) => {
                    setLanguage(v);
                    setError("");
                  }}
                />
                <div
                  className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground"
                  aria-live="polite"
                >
                  <p>
                    {copy.pack}{" "}
                    <span className="whitespace-nowrap">
                      {formatSize(recognitionPack(language).bytes, locale)}
                    </span>
                  </p>
                  <p>
                    {copy.engine}{" "}
                    <span className="whitespace-nowrap">
                      ~{formatSize(4000000, locale)}
                    </span>{" "}
                    ({copy.first})
                  </p>
                </div>
                <Button
                  ref={start}
                  className="w-fit"
                  size="touch"
                  variant={result?.value.trim() ? "secondary" : "default"}
                  onClick={() =>
                    result?.value ? setPending("rerun") : void run()
                  }
                >
                  <ScanText data-icon="inline-start" />
                  {copy.start}
                </Button>
              </fieldset>
            </>
          )}
          <div role="status" className="empty:hidden">
            {status}
          </div>
          {busy && (
            <Button
              className="w-fit"
              size="touch"
              variant="outline"
              onClick={cancel}
            >
              {text.cancel}
            </Button>
          )}
          {error && (
            <p role="alert" className="text-destructive">
              {error}
            </p>
          )}
          {result && !busy && (
            <TextResult result={result} change={setResult} copy={copy} />
          )}
        </Card>
        {help}
        {children}
      </ToolMain>
    </>
  );
}
