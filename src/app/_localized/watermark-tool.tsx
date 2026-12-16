"use client";
import { FilePickerButton } from "./file-picker-button";
import { ToolMain } from "./tool-main";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  Check,
  Download,
  ImagePlus,
  Redo2,
  RotateCcw,
  Stamp,
  Undo2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardContent,
  CardFooter,
  CardDescription,
} from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Input } from "@/components/ui/input";
import { checkPhoto } from "@/lib/image-processing/still-photo";
import { defaultMark, type Mark } from "@/lib/image-processing/watermark";
import {
  entry,
  edit,
  step,
  hasMark,
  prepareWatermark,
  type Entry,
} from "@/lib/image-processing/watermark-batch";
import type { Dictionary } from "./dictionaries";
import type { Locale } from "./locales";
import { cropLabels } from "./crop-labels";
import { formatSize } from "./format-size";
import { HasLocalFiles } from "./workspace-link";
import { watermarkCopy } from "./watermark-copy";
import { WatermarkControls } from "./watermark-controls";
import { WatermarkPreview } from "./watermark-preview";

type Result = { url: string; size: number };

export function WatermarkTool({
  locale,
  header,
  help,
  children,
  text,
}: {
  locale: Locale;
  header: ReactNode;
  help: ReactNode;
  children: ReactNode;
  text: Dictionary["photo"];
}) {
  const t = watermarkCopy[locale],
    labels = cropLabels[locale];
  const picker = useRef<HTMLInputElement>(null);
  const job = useRef<AbortController | null>(null);
  const [photos, setPhotos] = useState<Entry[]>([]);
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const current = photos[index];
  const mark = current?.states[current.index] ?? defaultMark;
  const failPreview = useCallback(
    () => setError(text.previewUnavailable),
    [text.previewUnavailable],
  );
  useEffect(() => () => job.current?.abort(), []);
  useEffect(
    () => () => results.forEach((r) => URL.revokeObjectURL(r.url)),
    [results],
  );

  function update(next: Entry[]) {
    setPhotos(next);
    setResults([]);
    setError("");
  }
  function replace(item: Entry) {
    update(photos.map((p, i) => (i === index ? item : p)));
  }
  function change(patch: Partial<Mark>, group?: string) {
    if (!busy) replace(edit(current, { ...mark, ...patch }, group, Date.now()));
  }
  async function run(
    action: (signal: AbortSignal) => Promise<void>,
    failure: string,
  ) {
    if (job.current) return;
    const controller = new AbortController();
    job.current = controller;
    setBusy(true);
    setError("");
    try {
      await action(controller.signal);
    } catch {
      if (!controller.signal.aborted) setError(failure);
    } finally {
      if (job.current === controller) {
        job.current = null;
        setBusy(false);
      }
    }
  }
  function choose(files: File[], logo = false) {
    if (!files.length) return;
    void run(async (signal) => {
      if (
        files.length > 10 ||
        files.reduce((sum, f) => sum + f.size, 0) > 64 * 1024 * 1024
      )
        throw Error();
      for (const file of files) {
        signal.throwIfAborted();
        if (await checkPhoto(file)) throw Error();
      }
      signal.throwIfAborted();
      if (logo) change({ logo: files[0] });
      else {
        setIndex(0);
        update(files.map(entry));
      }
    }, t.invalid);
  }
  function prepare() {
    void run(async (signal) => {
      const outputs: Blob[] = [];
      for (const item of photos) {
        signal.throwIfAborted();
        outputs.push(await prepareWatermark(item, signal));
      }
      signal.throwIfAborted();
      setResults(
        outputs.map((blob) => ({
          url: URL.createObjectURL(blob),
          size: blob.size,
        })),
      );
    }, t.failed);
  }
  const canPrepare = photos.every((item) => hasMark(item.states[item.index]));
  const chooseButton = (
    <FilePickerButton
      hasFiles={Boolean(current)}
      disabled={busy}
      onClick={() => picker.current?.click()}
    >
      <ImagePlus data-icon="inline-start" />
      {t.choose}
    </FilePickerButton>
  );
  return (
    <>
      <HasLocalFiles value={!!current}>{header}</HasLocalFiles>
      <ToolMain>
        <div className="border-l-4 border-primary pl-5 sm:pl-8">
          <h1 className="max-w-2xl text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl">
            {t.title}
          </h1>
          {!current && (
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-foreground/80">
              {t.description}
            </p>
          )}
        </div>
        <Card className="mt-8">
          <CardHeader className="grid-cols-1 gap-3">
            <Input
              hidden
              type="file"
              multiple
              ref={picker}
              disabled={busy}
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                const files = Array.from(e.target.files ?? []);
                e.target.value = "";
                choose(files);
              }}
            />
            {!current ? (
              <>
                <CardDescription>{t.limits}</CardDescription>
                <div>{chooseButton}</div>
              </>
            ) : (
              <>
                {photos.length > 1 && (
                  <ToggleGroup
                    type="single"
                    size="touch"
                    variant="outline"
                    disabled={busy}
                    aria-label={t.choose}
                    value={String(index)}
                    onValueChange={(v) => {
                      if (v) {
                        setIndex(Number(v));
                        setError("");
                      }
                    }}
                  >
                    {photos.map((item, i) => (
                      <ToggleGroupItem
                        key={i}
                        title={item.file.name}
                        value={String(i)}
                      >
                        {hasMark(item.states[item.index]) && (
                          <Check data-icon="inline-start" />
                        )}
                        <span className="truncate">{item.file.name}</span>
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                )}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex gap-1">
                    <Button
                      size="icon-touch"
                      variant="outline"
                      aria-label={labels.undo}
                      title={labels.undo}
                      disabled={busy || !current.index}
                      onClick={() => replace(step(current, -1))}
                    >
                      <Undo2 />
                    </Button>
                    <Button
                      size="icon-touch"
                      variant="outline"
                      aria-label={labels.redo}
                      title={labels.redo}
                      disabled={
                        busy || current.index === current.states.length - 1
                      }
                      onClick={() => replace(step(current, 1))}
                    >
                      <Redo2 />
                    </Button>
                    <Button
                      size="icon-touch"
                      variant="ghost"
                      aria-label={labels.reset}
                      title={labels.reset}
                      disabled={busy || mark === defaultMark}
                      onClick={() => replace(edit(current, defaultMark))}
                    >
                      <RotateCcw />
                    </Button>
                  </div>
                  <Button
                    size="icon-touch"
                    variant="ghost"
                    disabled={busy}
                    aria-label={t.remove}
                    title={t.remove}
                    onClick={() => {
                      update(photos.filter((_, i) => i !== index));
                      setIndex(Math.max(0, index - 1));
                    }}
                  >
                    <X />
                  </Button>
                </div>
              </>
            )}
          </CardHeader>
          {current && (
            <>
              <CardContent className="grid gap-2">
                <WatermarkPreview
                  file={current.file}
                  mark={mark}
                  move={t.move}
                  disabled={busy}
                  onMove={change}
                  onFailure={failPreview}
                />
                {!hasMark(mark) ? (
                  <CardDescription>{t.empty}</CardDescription>
                ) : (
                  !mark.repeat && <CardDescription>{t.move}</CardDescription>
                )}
              </CardContent>
              <CardContent>
                <WatermarkControls
                  locale={locale}
                  mark={mark}
                  disabled={busy}
                  onChange={change}
                  onLogo={(file) => choose([file], true)}
                />
              </CardContent>
              {photos.length > 1 && (
                <CardContent>
                  <Button
                    size="touch"
                    variant="outline"
                    disabled={busy || !hasMark(mark)}
                    onClick={() => update(photos.map((p) => edit(p, mark)))}
                  >
                    {t.applyAll}
                  </Button>
                </CardContent>
              )}
            </>
          )}
          {error && (
            <CardContent role="alert" className="text-destructive">
              {error}
            </CardContent>
          )}
          {(busy || current) && (
            <CardFooter className="flex flex-wrap gap-2">
              {busy ? (
                <>
                  <span role="status">{text.processing}</span>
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
                </>
              ) : (
                <>
                  {results.length ? (
                    results.map((result, i) => (
                      <Button key={result.url} asChild size="touch">
                        <a
                          href={result.url}
                          download={`watermark-${i + 1}.png`}
                        >
                          <Download data-icon="inline-start" />
                          <span className="truncate">
                            {results.length === 1
                              ? text.save.replace("{format}", "PNG")
                              : text.batchSaveFile.replace(
                                  "{file}",
                                  photos[i].file.name,
                                )}
                          </span>
                          {formatSize(result.size, locale)}
                        </a>
                      </Button>
                    ))
                  ) : (
                    <Button
                      size="touch"
                      disabled={!canPrepare}
                      onClick={prepare}
                    >
                      <Stamp data-icon="inline-start" />
                      {t.prepare}
                    </Button>
                  )}
                  {chooseButton}
                </>
              )}
            </CardFooter>
          )}
        </Card>
        {current ? help : children}
      </ToolMain>
    </>
  );
}
