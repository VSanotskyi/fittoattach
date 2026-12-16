"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Download, FilePlus2, Fullscreen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  openPdf,
  pageLimit,
  pdfByteLimit,
  signaturePreview,
  thumbnail,
} from "@/lib/pdf-pages";
import { pageGroups } from "@/lib/pdf-ranges";
import { inkPath } from "@/lib/signature";
import { FilePickerButton } from "./file-picker-button";
import { ToolHeading, ToolMain } from "./tool-main";
import { HasLocalFiles } from "./workspace-link";
import { PdfPreview } from "./pdf-preview";
import { SavePages } from "./save-pages";
import { SignatureEditor, type Signature, type View } from "./signature-editor";
import type { ActionCopy } from "./pdf-actions-copy";
import { mergeCopy } from "./merge-copy";
import { compressCopy } from "./compress-copy";
import { imagesCopy } from "./images-copy";
import { pdfLabels } from "./pdf-labels";
import type { Locale } from "./locales";
import type { Dictionary } from "./dictionaries";
import { formatSize } from "./format-size";

type Task = "split-pdf" | "sign-pdf";
type Source = { file: File; count: number; images: string[]; view?: View };
type Output = { file: File; count: number; url: string };
type Labels = { locale: Locale; text: Dictionary["photo"] };
const blank: Signature = {
  placed: false,
  strokes: [],
  position: { x: 50, y: 80, size: 40 },
};

async function read(
  file: File,
  task: Task,
  number: number,
  signal: AbortSignal,
) {
  if (file.size > pdfByteLimit) return "large";
  const pdf = await openPdf(file, signal);
  try {
    const count = pdf.numPages;
    if (!count || count > pageLimit) return "pages";
    const images: string[] = [];
    if (task === "sign-pdf")
      return {
        file,
        count,
        images,
        view: await signaturePreview(pdf, number, signal),
      };
    for (let i = 1; i <= count; i++)
      images.push(await thumbnail(pdf, i, signal));
    return { file, count, images };
  } finally {
    if (!signal.aborted) await pdf.loadingTask.destroy();
  }
}

async function prepare(
  source: Source,
  ranges: string,
  signature: Signature,
  signal: AbortSignal,
) {
  if (source.view) {
    const { signPdf } = await import("@/lib/sign-pdf");
    return signPdf(
      source.file,
      source.view.number,
      source.view,
      inkPath(signature.strokes),
      signature.position,
      signal,
    );
  }
  const { splitPdf } = await import("@/lib/split-pdf");
  return splitPdf(source.file, ranges, signal);
}

export function PdfActionTool({
  task,
  copy,
  locale,
  text,
  header,
  help,
  children,
}: Labels & {
  task: Task;
  copy: ActionCopy;
  header: ReactNode;
  help: ReactNode;
  children: ReactNode;
}) {
  const t = copy[task],
    pdf = pdfLabels[locale],
    merge = mergeCopy[locale],
    split = copy["split-pdf"];
  const messages = {
    large: merge.limit,
    pages: merge.limit,
    form: merge.unsupported,
    references: merge.unsupported,
    locked: pdf.locked,
    invalid: pdf.invalid,
    signed: compressCopy[locale].signed,
    ranges: split.invalid,
  };
  const [source, setSource] = useState<Source>();
  const [pending, setPending] = useState<Source>();
  const [ranges, setRanges] = useState("");
  const [signature, setSignature] = useState(blank);
  const [output, setOutput] = useState<Output[]>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<keyof typeof messages>();
  const picker = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const job = useRef<AbortController | null>(null);
  useEffect(() => () => job.current?.abort(), []);
  useEffect(
    () => () => output?.forEach((item) => URL.revokeObjectURL(item.url)),
    [output],
  );

  const groups =
    source && !source.view ? pageGroups(ranges, source.count) : undefined;
  function invalidate() {
    setOutput(undefined);
    setError(undefined);
  }
  function allPages(next: Source) {
    invalidate();
    setRanges(next.images.map((_, i) => i + 1).join(", "));
  }
  function replace(next: Source) {
    allPages(next);
    setSource(next);
    setSignature(blank);
  }
  async function run(file?: File, page?: number) {
    if (job.current) return;
    const controller = new AbortController(),
      signal = controller.signal;
    job.current = controller;
    setBusy(true);
    setError(undefined);
    try {
      if (file) {
        // A browser preview may still be a form or a digitally signed PDF.
        // Check a replacement before asking to discard the current work.
        if (source && !page && file.size <= pdfByteLimit) {
          const { replacementError } = await import("@/lib/pdf-edit");
          const replacement = await replacementError(file, signal);
          signal.throwIfAborted();
          if (typeof replacement === "string") {
            setError(replacement);
            return;
          }
        }
        const result = await read(file, task, page ?? 1, signal);
        signal.throwIfAborted();
        if (typeof result === "string") setError(result);
        else if (page) {
          invalidate();
          setSource(result);
        } else if (source) setPending(result);
        else replace(result);
      } else if (source) {
        const result = await prepare(source, ranges, signature, signal);
        signal.throwIfAborted();
        if (typeof result === "string") setError(result);
        else
          setOutput(
            (Array.isArray(result) ? result : [result]).map((item) => ({
              ...item,
              url: URL.createObjectURL(item.file),
            })),
          );
      }
    } catch (e) {
      if (!signal.aborted)
        setError(
          e instanceof Error && e.name === "PasswordException"
            ? "locked"
            : "invalid",
        );
    } finally {
      if (!signal.aborted) {
        job.current = null;
        setBusy(false);
      }
    }
  }
  return (
    <>
      <HasLocalFiles value={busy || !!source}>{header}</HasLocalFiles>
      <ToolMain>
        <ToolHeading
          title={t.title}
          description={t.description}
          active={!!source}
        />
        <Card className="mt-8 gap-4 p-4 sm:p-6">
          <Input
            hidden
            type="file"
            ref={picker}
            accept="application/pdf,.pdf"
            disabled={busy}
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) void run(file);
            }}
          />
          <p className="text-sm text-muted-foreground">
            {compressCopy[locale].hint}
          </p>
          <FilePickerButton
            ref={opener}
            hasFiles={!!source}
            className="w-fit"
            disabled={busy}
            onClick={() => picker.current?.click()}
          >
            <FilePlus2 data-icon="inline-start" />
            {pdf.choose}
          </FilePickerButton>
          <Dialog
            open={!!pending}
            onOpenChange={(open) => {
              if (!open) setPending(undefined);
            }}
          >
            <DialogContent
              aria-describedby={undefined}
              onCloseAutoFocus={(e) => {
                e.preventDefault();
                opener.current?.focus();
              }}
            >
              <DialogTitle>{copy.replace}</DialogTitle>
              <div className="flex flex-wrap gap-2">
                <DialogClose asChild>
                  <Button size="touch" variant="outline">
                    {text.cancel}
                  </Button>
                </DialogClose>
                <DialogClose asChild>
                  <Button
                    size="touch"
                    variant="destructive"
                    onClick={() => {
                      if (pending) replace(pending);
                    }}
                  >
                    {copy.confirm}
                  </Button>
                </DialogClose>
              </div>
            </DialogContent>
          </Dialog>
          {source && (
            <fieldset disabled={busy} className="grid min-w-0 gap-4">
              {source.view ? (
                <SignatureEditor
                  view={source.view}
                  count={source.count}
                  locale={locale}
                  copy={copy["sign-pdf"]}
                  {...signature}
                  busy={busy}
                  change={(edit) => {
                    invalidate();
                    setSignature((prev) => ({ ...prev, ...edit }));
                  }}
                  changePage={(number) => void run(source.file, number)}
                />
              ) : (
                <>
                  <label className="grid gap-2">
                    {split.ranges} · {pdf.page} 1–{source.count}
                    <Input
                      value={ranges}
                      maxLength={120}
                      aria-invalid={!groups}
                      aria-describedby="range-hint"
                      onChange={(e) => {
                        invalidate();
                        setRanges(e.target.value);
                      }}
                    />
                  </label>
                  <p id="range-hint" className="text-sm text-muted-foreground">
                    {split.hint}
                  </p>
                  <Button
                    variant="outline"
                    className="w-fit"
                    size="touch"
                    onClick={() => allPages(source)}
                  >
                    {split.each}
                  </Button>
                  {!groups && (
                    <p role="alert" className="text-destructive">
                      {split.invalid}
                    </p>
                  )}
                </>
              )}
              {!output && (!source.view || signature.placed) && (
                <Button
                  className="w-fit"
                  size="touch"
                  disabled={!source.view && !groups}
                  onClick={() => void run()}
                >
                  {copy.prepare}
                </Button>
              )}
            </fieldset>
          )}
          {busy && (
            <div className="flex flex-wrap gap-2 items-center">
              <span role="status">{pdf.processing}</span>
              <Button
                size="touch"
                variant="outline"
                onClick={() => {
                  job.current?.abort();
                  job.current = null;
                  setBusy(false);
                }}
              >
                {text.cancel}
              </Button>
            </div>
          )}
          {error && (
            <p role="alert" className="text-destructive">
              {messages[error]}
            </p>
          )}
          {output && <Results output={output} locale={locale} text={text} />}
          {source && groups && !output && (
            <ol
              aria-live="polite"
              className="grid gap-3 divide-y divide-border"
            >
              {groups.map((numbers, i) => (
                <li
                  className="flex flex-wrap items-center gap-2 pt-2"
                  key={numbers[0]}
                >
                  <span className="text-sm font-medium">PDF {i + 1}</span>
                  {numbers.map((number) => (
                    <PdfPreview
                      key={number}
                      source={{
                        file: source.file,
                        count: 1,
                        single: { number, rotation: 0 },
                      }}
                      locale={locale}
                      text={text}
                      label={pdf.page + " " + number}
                    >
                      <Button
                        variant="preview"
                        size="preview"
                        className="size-20 sm:h-20"
                        aria-label={pdf.page + " " + number}
                        disabled={busy}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element -- Local PDF thumbnail */}
                        <img
                          src={source.images[number - 1]}
                          className="size-14 object-contain"
                          alt=""
                        />
                        <span className="absolute bottom-0 right-1">
                          {number}
                        </span>
                      </Button>
                    </PdfPreview>
                  ))}
                </li>
              ))}
            </ol>
          )}
        </Card>
        {source ? help : children}
      </ToolMain>
    </>
  );
}

function Results({ output, locale, text }: Labels & { output: Output[] }) {
  const labels = imagesCopy[locale];
  const many = output.length > 1;
  return (
    <div className="grid min-w-0 gap-3" aria-live="polite">
      {many && (
        <SavePages
          files={output.map(({ file }) => ({ name: file.name, blob: file }))}
          locale={locale}
        />
      )}
      {output.map(({ file, count, url }) => (
        <div
          key={url}
          className="flex flex-wrap items-center gap-2 border-t border-border pt-3"
        >
          <span className="text-sm tabular-nums">
            {file.name} · {formatSize(file.size, locale)}
          </span>
          <PdfPreview
            source={{ file, count }}
            label={labels.preview}
            locale={locale}
            text={text}
          >
            <Button
              size="icon-touch"
              variant="outline"
              aria-label={labels.preview + " · " + file.name}
            >
              <Fullscreen />
            </Button>
          </PdfPreview>
          <Button size="touch" variant={many ? "secondary" : "default"} asChild>
            <a
              href={url}
              download={file.name}
              aria-label={labels.save + " · " + file.name}
            >
              <Download data-icon="inline-start" />
              {labels.save}
            </a>
          </Button>
        </div>
      ))}
    </div>
  );
}
