import { useEffect, useRef, useState } from "react";
import { FileText, Check } from "lucide-react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  openPdf,
  thumbnail,
  pageFile,
  pdfByteLimit,
  pageLimit,
} from "@/lib/pdf-pages";
import { pdfLabels } from "./pdf-labels";
import type { Locale } from "./locales";

type ImportProps = {
  locale: Locale;
  cancel: string;
  replacing: boolean;
  onImport: (files: File[], format: "image/jpeg" | "image/png") => void;
};

export function PdfImport(props: ImportProps) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    function openFromMenu() {
      if (window.location.hash !== "#pdf") return;
      setOpen(true);
      window.history.replaceState(window.history.state, "", "#photos");
    }
    openFromMenu();
    window.addEventListener("hashchange", openFromMenu);
    return () => window.removeEventListener("hashchange", openFromMenu);
  }, []);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button id="pdf" type="button" variant="outline" size="touch">
          <FileText data-icon="inline-start" />
          PDF → JPG / PNG
        </Button>
      </DialogTrigger>
      {open && <PdfPicker {...props} close={() => setOpen(false)} />}
    </Dialog>
  );
}

function PdfPicker({
  locale,
  cancel,
  replacing,
  onImport,
  close,
}: ImportProps & { close: () => void }) {
  const t = pdfLabels[locale];
  const picker = useRef<HTMLInputElement>(null);
  const active = useRef<AbortController | null>(null);
  const [pdf, setPdf] = useState<PDFDocumentProxy>();
  const [images, setImages] = useState<string[]>([]);
  const [start, setStart] = useState(1);
  const [selection, setSelection] = useState<string[]>([]);
  const [format, setFormat] = useState<"image/jpeg" | "image/png">(
    "image/jpeg",
  );
  const [busy, setBusy] = useState<"loading" | "rendering">();
  const [error, setError] = useState<string>();
  const [progress, setProgress] = useState(0);

  useEffect(() => () => active.current?.abort(), []);

  async function preview(
    doc: PDFDocumentProxy,
    first: number,
    signal: AbortSignal,
  ) {
    setBusy("loading");
    setStart(first);
    setImages([]);
    try {
      for (
        let i = first;
        i <= Math.min(doc.numPages, first + pageLimit - 1);
        i++
      ) {
        const image = await thumbnail(doc, i, signal);
        if (signal.aborted) return;
        setImages((previous) => [...previous, image]);
      }
    } catch {
      if (!signal.aborted) setError(t.invalid);
    } finally {
      if (!signal.aborted) setBusy(undefined);
    }
  }

  async function load(file: File) {
    active.current?.abort();
    setError(undefined);
    setPdf(undefined);
    setSelection([]);
    if (file.size > pdfByteLimit) {
      setError(t.large);
      return;
    }
    const controller = new AbortController();
    active.current = controller;
    const { signal } = controller;
    setBusy("loading");
    try {
      const doc = await openPdf(file, signal);
      if (signal.aborted) return;
      setPdf(doc);
      if (doc.numPages <= pageLimit)
        setSelection(
          Array.from({ length: doc.numPages }, (_, i) => String(i + 1)),
        );
      await preview(doc, 1, signal);
    } catch (reason) {
      if (signal.aborted) return;
      setError(
        reason instanceof Error && reason.name === "PasswordException"
          ? t.locked
          : t.invalid,
      );
      setBusy(undefined);
      controller.abort();
    }
  }

  async function convert() {
    const signal = active.current?.signal;
    if (!pdf || !signal || !selection.length || busy) return;
    setBusy("rendering");
    setProgress(0);
    const files: File[] = [];
    try {
      for (const n of selection.map(Number).sort((a, b) => a - b)) {
        files.push(await pageFile(pdf, n, signal));
        if (signal.aborted) return;
        setProgress(files.length);
      }
      onImport(files, format);
      close();
    } catch {
      if (!signal.aborted) {
        setError(t.invalid);
        setBusy(undefined);
      }
    }
  }

  function move(offset: number) {
    const signal = active.current?.signal;
    if (pdf && signal && !busy) void preview(pdf, start + offset, signal);
  }

  return (
    <DialogContent className="max-h-[90dvh] grid-cols-[minmax(0,1fr)] overflow-y-auto sm:max-w-xl">
      <DialogTitle>PDF → JPG / PNG</DialogTitle>
      <DialogDescription>
        {t.hint} {replacing && t.replace}
      </DialogDescription>
      <input
        hidden
        ref={picker}
        type="file"
        accept=".pdf,application/pdf"
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (file) void load(file);
        }}
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          size="touch"
          variant={pdf ? "outline" : "default"}
          disabled={!!busy}
          onClick={() => picker.current?.click()}
        >
          <FileText data-icon="inline-start" />
          {t.choose}
        </Button>
        <ToggleGroup
          type="single"
          size="touch"
          variant="outline"
          aria-label="JPG / PNG"
          disabled={!!busy}
          value={format}
          onValueChange={(v) => {
            if (v === "image/jpeg" || v === "image/png") setFormat(v);
          }}
        >
          <ToggleGroupItem value="image/jpeg">JPG</ToggleGroupItem>
          <ToggleGroupItem value="image/png">PNG</ToggleGroupItem>
        </ToggleGroup>
      </div>
      {error && <Alert variant="destructive">{error}</Alert>}
      {pdf && !error && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-1">
            {pdf.numPages > pageLimit ? (
              <>
                <Button
                  size="touch"
                  variant="outline"
                  disabled={!!busy || start === 1}
                  onClick={() => move(-pageLimit)}
                >
                  {t.previous}
                </Button>
                <span>
                  {start}–{Math.min(start + pageLimit - 1, pdf.numPages)} /{" "}
                  {pdf.numPages}
                </span>
                <Button
                  size="touch"
                  variant="outline"
                  disabled={!!busy || start + pageLimit > pdf.numPages}
                  onClick={() => move(pageLimit)}
                >
                  {t.next}
                </Button>
              </>
            ) : null}
            <Button
              size="touch"
              variant="ghost"
              disabled={!!busy}
              onClick={() =>
                setSelection(
                  selection.length
                    ? []
                    : images.map((_, i) => String(start + i)),
                )
              }
            >
              {selection.length ? t.none : t.all}
            </Button>
          </div>
          <ToggleGroup
            type="multiple"
            variant="outline"
            size="touch"
            className="grid max-h-[36dvh] auto-rows-max grid-cols-2 gap-2 overflow-y-auto p-1 sm:grid-cols-4"
            aria-label={t.page}
            value={selection}
            onValueChange={(values) => {
              if (values.length <= pageLimit) setSelection(values);
            }}
            disabled={!!busy}
          >
            {images.map((src, i) => {
              const value = String(start + i);
              const checked = selection.includes(value);
              return (
                <ToggleGroupItem
                  key={value}
                  value={value}
                  disabled={
                    !!busy || (!checked && selection.length >= pageLimit)
                  }
                  className="min-w-0 flex-col"
                  aria-label={t.page + " " + value}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- Local page preview */}
                  <img
                    src={src}
                    alt=""
                    className="h-24 w-full object-contain"
                  />
                  <span className="flex items-center gap-1">
                    {checked && <Check />}
                    {value}
                  </span>
                </ToggleGroupItem>
              );
            })}
          </ToggleGroup>
        </>
      )}
      <div role="status">
        {busy === "loading"
          ? t.loading
          : busy === "rendering"
            ? `${t.rendering} ${progress}/${selection.length}`
            : null}
      </div>
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="outline" size="touch" onClick={close}>
          {cancel}
        </Button>
        {pdf && !error && (
          <Button
            size="touch"
            disabled={!!busy || !selection.length}
            onClick={convert}
          >
            {t.apply} ({selection.length})
          </Button>
        )}
      </div>
    </DialogContent>
  );
}
