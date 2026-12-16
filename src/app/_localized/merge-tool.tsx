"use client";
import { ConfirmReplacement } from "./confirm-replacement";
import type { organizerLabels } from "./organize-copy";
import { FilePickerButton } from "./file-picker-button";
import { ToolHeading, ToolMain } from "./tool-main";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Files,
  ListOrdered,
  FilePlus2,
  Download,
  Fullscreen,
  Undo2,
  Redo2,
  ArrowUp,
  ArrowDown,
  RotateCw,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { openPdf, thumbnail, pageLimit, pdfByteLimit } from "@/lib/pdf-pages";
import type { mergePdfs, MergePage } from "@/lib/merge-pdf";
import { PdfPreview } from "./pdf-preview";
import { PageHandle } from "./page-handle";
import { HasLocalFiles } from "./workspace-link";
import { formatSize } from "./format-size";
import { mergeCopy } from "./merge-copy";
import { imagesCopy } from "./images-copy";
import { pdfLabels } from "./pdf-labels";
import { cropLabels } from "./crop-labels";
import { compressCopy } from "./compress-copy";
import type { Locale } from "./locales";
import type { Dictionary } from "./dictionaries";

type Entry = MergePage & { id: number; rotation: number; image: string };
type Result = Awaited<ReturnType<typeof mergePdfs>>;
type Output = Exclude<Result, string> & { url: string };

function total(pages: Entry[], added: File[] = []) {
  return [...new Set([...pages.map((p) => p.file), ...added])].reduce(
    (sum, file) => sum + file.size,
    0,
  );
}

async function readPages(files: File[], pages: Entry[], signal: AbortSignal) {
  if (
    total(pages, files) > pdfByteLimit ||
    pages.length + files.length > pageLimit
  )
    return "limit";
  const added: Entry[] = [];
  let id = Math.max(0, ...pages.map((p) => p.id));
  for (const file of files) {
    signal.throwIfAborted();
    const pdf = await openPdf(file, signal);
    try {
      if (
        !pdf.numPages ||
        pages.length + added.length + pdf.numPages > pageLimit
      )
        return "limit";
      for (let number = 1; number <= pdf.numPages; number++) {
        const image = await thumbnail(pdf, number, signal);
        added.push({ id: ++id, file, number, rotation: 0, image });
      }
    } finally {
      if (!signal.aborted) await pdf.loadingTask.destroy();
    }
  }
  return added;
}

export function MergeTool({
  organize,
  locale,
  text,
  header,
  help,
  children,
}: {
  organize?: ReturnType<typeof organizerLabels>;
  locale: Locale;
  text: Dictionary["photo"];
  header: ReactNode;
  help: ReactNode;
  children: ReactNode;
}) {
  const t = mergeCopy[locale],
    pdf = pdfLabels[locale],
    labels = imagesCopy[locale],
    edit = cropLabels[locale];
  const messages = {
    pages: t.limit,
    large: t.limit,
    limit: t.limit,
    form: t.unsupported,
    references: t.unsupported,
    signed: compressCopy[locale].signed,
    locked: pdf.locked,
    invalid: pdf.invalid,
  };
  const [history, setHistory] = useState<Entry[][]>([[]]);
  const [step, setStep] = useState(0);
  const pages = history[step];
  const [target, setTarget] = useState<number>();
  const [error, setError] = useState<keyof typeof messages>();
  const [output, setOutput] = useState<Output>();
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<Entry[]>();
  const opener = useRef<HTMLButtonElement>(null);
  const undo = useRef<HTMLButtonElement>(null);
  const previews = useRef<(HTMLButtonElement | null)[]>([]);
  const picker = useRef<HTMLInputElement>(null);
  const job = useRef<AbortController | null>(null);
  useEffect(() => () => job.current?.abort(), []);
  useEffect(
    () => () => {
      if (output) URL.revokeObjectURL(output.url);
    },
    [output],
  );
  function select(index: number) {
    setOutput(undefined);
    setError(undefined);
    setStep(index);
  }
  function replace(next: Entry[]) {
    setHistory([next]);
    select(0);
  }
  function change(next: Entry[]) {
    const previous = history.slice(Math.max(0, step - 48), step + 1);
    // Evict old snapshots if removed files would exceed the local input budget.
    while (
      previous.length &&
      total([...previous.flat(), ...next]) > pdfByteLimit
    )
      previous.shift();
    setHistory([...previous, next]);
    select(previous.length);
  }
  function removePages(index?: number) {
    const next = pages.filter((_, i) => index !== undefined && i !== index);
    change(next);
    requestAnimationFrame(() => {
      if (index === undefined || !next.length) undo.current?.focus();
      else previews.current[Math.min(index, next.length - 1)]?.focus();
    });
  }
  function move(from: number, to: number) {
    if (from === to || !pages[to]) return;
    const next = pages.slice();
    next.splice(to, 0, ...next.splice(from, 1));
    change(next);
  }
  async function run(files?: File[]) {
    if (job.current) return;
    const controller = new AbortController();
    const { signal } = controller;
    job.current = controller;
    setBusy(true);
    setError(undefined);
    try {
      if (files) {
        if (organize) {
          if (files.length !== 1) {
            setError("invalid");
            return;
          }
          const { replacementError } = await import("@/lib/pdf-edit");
          const reason = await replacementError(files[0], signal);
          signal.throwIfAborted();
          if (reason) {
            setError(reason);
            return;
          }
        }
        const added = await readPages(files, organize ? [] : pages, signal);
        signal.throwIfAborted();
        if (typeof added === "string") setError(added);
        else if (!organize) change([...pages, ...added]);
        else if (pages.length || history.length > 1) setPending(added);
        else replace(added);
      } else {
        const { mergePdfs } = await import("@/lib/merge-pdf");
        const result = await mergePdfs(pages, signal);
        signal.throwIfAborted();
        if (typeof result === "string") setError(result);
        else setOutput({ ...result, url: URL.createObjectURL(result.file) });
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
      <HasLocalFiles value={busy || history.length > 1 || !!pages.length}>
        {header}
      </HasLocalFiles>
      <ToolMain>
        <ToolHeading
          title={organize?.title ?? t.title}
          description={organize?.description ?? t.description}
          active={pages.length > 0}
        />
        <Card className="mt-8 gap-4 p-4 sm:p-6">
          <Input
            type="file"
            hidden
            multiple={!organize}
            ref={picker}
            accept="application/pdf,.pdf"
            disabled={busy}
            onChange={(e) => {
              const files = Array.from(e.target.files ?? []);
              e.target.value = "";
              if (files.length) void run(files);
            }}
          />
          {organize && (
            <ConfirmReplacement
              open={!!pending}
              opener={opener}
              title={organize.replace}
              confirm={organize.confirm}
              cancel={text.cancel}
              dismiss={() => setPending(undefined)}
              accept={() => {
                if (pending) replace(pending);
              }}
            />
          )}
          <p className="text-sm text-muted-foreground">
            {organize ? compressCopy[locale].hint : t.limit}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <FilePickerButton
              ref={opener}
              hasFiles={Boolean(pages.length)}
              disabled={busy}
              onClick={() => picker.current?.click()}
            >
              <FilePlus2 data-icon="inline-start" />
              {organize ? pdf.choose : t.add}
            </FilePickerButton>
            {history.length > 1 && (
              <>
                <Button
                  size="icon-touch"
                  variant="outline"
                  ref={undo}
                  title={edit.undo}
                  aria-label={edit.undo}
                  disabled={busy || !step}
                  onClick={() => select(step - 1)}
                >
                  <Undo2 />
                </Button>
                <Button
                  size="icon-touch"
                  variant="outline"
                  title={edit.redo}
                  aria-label={edit.redo}
                  disabled={busy || step === history.length - 1}
                  onClick={() => select(step + 1)}
                >
                  <Redo2 />
                </Button>
              </>
            )}
            {pages.length > 0 && (
              <Button
                variant="ghost"
                size="touch"
                disabled={busy}
                onClick={() => removePages()}
              >
                {t.clear}
              </Button>
            )}
          </div>
          {pages.length > 0 && (
            <p aria-live="polite" className="text-sm tabular-nums">
              {pages.length} / {pageLimit} · {formatSize(total(pages), locale)}
            </p>
          )}
          {busy && (
            <div className="flex flex-wrap items-center gap-2">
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
          {pages.length > 0 && (
            <ol className="divide-y divide-border border-y border-border">
              {pages.map((item, i) => {
                const label = pdf.page + " " + (i + 1);
                const { file, image, number, rotation } = item;
                return (
                  <li
                    key={item.id}
                    data-page={i}
                    className={cn(
                      "flex flex-wrap items-center justify-between gap-2 py-3",
                      target === i && "bg-accent",
                    )}
                  >
                    <div className="flex min-w-0 flex-1 basis-60 items-center gap-2">
                      <PageHandle
                        i={i}
                        disabled={busy || pages.length < 2}
                        label={labels.move + " · " + label}
                        move={move}
                        target={target}
                        setTarget={setTarget}
                      />
                      <PdfPreview
                        source={{
                          file,
                          count: 1,
                          single: { number, rotation },
                        }}
                        label={label}
                        locale={locale}
                        text={text}
                      >
                        <Button
                          ref={(button) => {
                            previews.current[i] = button;
                          }}
                          size="preview"
                          variant="preview"
                          className="size-20 sm:h-20"
                          disabled={busy}
                          aria-label={labels.preview + " · " + label}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element -- Local PDF thumbnail */}
                          <img
                            src={image}
                            alt=""
                            className="size-16 object-contain"
                            style={{ transform: "rotate(" + rotation + "deg)" }}
                          />
                          <Fullscreen className="absolute right-0 bottom-0" />
                        </Button>
                      </PdfPreview>
                      <div className="min-w-0 text-sm">
                        <strong>{label}</strong>
                        <p
                          className="truncate text-muted-foreground"
                          title={file.name}
                        >
                          <bdi>{file.name}</bdi>
                        </p>
                        <span className="text-xs text-muted-foreground">
                          #{number}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-1">
                      <Button
                        variant="outline"
                        size="icon-touch"
                        title={labels.up}
                        aria-label={labels.up + " · " + label}
                        disabled={busy || !i}
                        onClick={() => move(i, i - 1)}
                      >
                        <ArrowUp />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon-touch"
                        title={labels.down}
                        aria-label={labels.down + " · " + label}
                        disabled={busy || i === pages.length - 1}
                        onClick={() => move(i, i + 1)}
                      >
                        <ArrowDown />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon-touch"
                        title={edit.rotate}
                        aria-label={edit.rotate + " · " + label}
                        disabled={busy}
                        onClick={() =>
                          change(
                            pages.with(i, {
                              ...item,
                              rotation: (rotation + 90) % 360,
                            }),
                          )
                        }
                      >
                        <RotateCw />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-touch"
                        title={labels.remove}
                        aria-label={labels.remove + " · " + label}
                        disabled={busy}
                        onClick={() => removePages(i)}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
          {pages.length > 0 && !busy && !output && (
            <Button size="touch" className="self-start" onClick={() => run()}>
              {organize ? (
                <ListOrdered data-icon="inline-start" />
              ) : (
                <Files data-icon="inline-start" />
              )}
              {organize?.prepare ?? t.menu}
            </Button>
          )}
          {output && (
            <div className="flex flex-wrap items-center gap-2">
              <Button size="touch" asChild>
                <a
                  download={organize ? "organized.pdf" : output.file.name}
                  href={output.url}
                >
                  <Download data-icon="inline-start" />
                  {labels.save}
                </a>
              </Button>
              <PdfPreview
                source={{ file: output.file, count: output.count }}
                locale={locale}
                text={text}
                label={labels.preview}
              >
                <Button size="touch" variant="outline">
                  <Fullscreen data-icon="inline-start" />
                  {labels.preview}
                </Button>
              </PdfPreview>
              <span role="status" className="text-sm tabular-nums">
                {formatSize(output.file.size, locale)}
              </span>
            </div>
          )}
        </Card>
        {pages.length ? help : children}
      </ToolMain>
    </>
  );
}
