"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  Download,
  Fullscreen,
  GripVertical,
  ImagePlus,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectGroup,
  SelectValue,
} from "@/components/ui/select";
import { imagesToPdf, pageBudget, type Layout } from "@/lib/images-to-pdf";
import { pageLimit } from "@/lib/pdf-pages";
import { HasLocalFiles } from "./workspace-link";
import { CropControls } from "./crop-editor";
import { PdfPreview } from "./pdf-preview";
import { pdfLabels } from "./pdf-labels";
import { imagesCopy } from "./images-copy";
import { usePhotoBatch } from "./use-photo-batch";
import { formatSize } from "./format-size";
import type { Dictionary } from "./dictionaries";
import type { Locale } from "./locales";

type Labels = { locale: Locale; text: Dictionary["photo"] };
type Entries = ReturnType<typeof usePhotoBatch>["entries"];

function Choice<T extends string>({
  label,
  value,
  options,
  change,
}: {
  label: string;
  value: T;
  options: Record<T, string>;
  change: (v: T) => void;
}) {
  return (
    <Field>
      <FieldLabel>{label}</FieldLabel>
      <Select value={value} onValueChange={(v) => change(v as T)}>
        <SelectTrigger aria-label={label} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {Object.entries<string>(options).map(([key, name]) => (
              <SelectItem key={key} value={key}>
                {name}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </Field>
  );
}

function Result({
  entries,
  layout,
  limit,
  text,
  locale,
}: { entries: Entries; layout: Layout; limit: number } & Labels) {
  const t = imagesCopy[locale];
  const [result, setResult] = useState<{ file: File; url: string } | null>();
  useEffect(() => {
    const controller = new AbortController();
    let url: string | undefined;
    const images = entries.flatMap((entry) =>
      entry.state.status === "ready" ? [entry.state.blob] : [],
    );
    if (!images.length || images.length !== entries.length) return;
    imagesToPdf(images, layout, limit, controller.signal)
      .then((file) => {
        if (controller.signal.aborted) return;
        url = URL.createObjectURL(file);
        setResult({ file, url });
      })
      .catch(() => {
        if (!controller.signal.aborted) setResult(null);
      });
    return () => {
      controller.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [entries, layout, limit]);
  if (result === null) return <p role="alert">{t.failed}</p>;
  if (!result) return <p role="status">{text.processing}</p>;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button asChild size="touch">
        <a download={result.file.name} href={result.url}>
          <Download data-icon="inline-start" />
          {t.save}
        </a>
      </Button>
      <PdfPreview
        source={{ file: result.file, count: entries.length }}
        label={t.preview}
        locale={locale}
        text={text}
      >
        <Button size="touch" variant="outline">
          <Fullscreen data-icon="inline-start" />
          {t.preview}
        </Button>
      </PdfPreview>
      <span role="status" className="text-sm tabular-nums">
        {formatSize(result.file.size, locale)}
      </span>
    </div>
  );
}

export function ImagesTool({
  locale,
  text,
  header,
  help,
  children,
}: Labels & { header: ReactNode; help: ReactNode; children: ReactNode }) {
  const batch = usePhotoBatch(true);
  const { entries } = batch;
  const t = imagesCopy[locale];
  const picker = useRef<HTMLInputElement>(null);
  const [layout, setLayout] = useState<Layout>({
    paper: "A4",
    orientation: "auto",
    margin: 5,
  });
  const [limit, setLimit] = useState(5_000_000);
  const [overflow, setOverflow] = useState(false);
  const [target, setTarget] = useState<number>();
  const count = entries.length;
  const budget = pageBudget(limit, count);
  const ready = count > 0 && entries.every((e) => e.state.status === "ready");
  const revision = JSON.stringify([
    layout,
    limit,
    ...entries.map((e) =>
      e.state.status === "ready" ? e.state.result.url : e.id,
    ),
  ]);
  return (
    <>
      <HasLocalFiles value={count > 0}>{header}</HasLocalFiles>
      <main className="mx-auto max-w-3xl px-5 py-12 sm:px-12 sm:py-20">
        <div className="border-l-4 border-primary pl-5 sm:pl-8">
          <h1 className="max-w-2xl text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl">
            {count ? t.menu : t.title}
          </h1>
          {count === 0 && (
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-foreground/80">
              {t.description}
            </p>
          )}
        </div>
        <Card className="mt-8 gap-5 p-4 sm:p-6">
          <Input
            hidden
            type="file"
            multiple
            ref={picker}
            accept="image/jpeg,image/png,image/heic,image/heif,.heic,.heif,image/webp,image/avif,image/bmp,image/gif"
            onChange={(e) => {
              const files = Array.from(e.currentTarget.files ?? []);
              e.currentTarget.value = "";
              setOverflow(count + files.length > pageLimit);
              if (files.length && count + files.length <= pageLimit)
                batch.append(files, pageBudget(limit, count + files.length));
            }}
          />
          <div className="flex flex-wrap items-center gap-3">
            <Button
              size="touch"
              variant={count ? "secondary" : "default"}
              disabled={count >= pageLimit}
              onClick={() => picker.current?.click()}
            >
              <ImagePlus data-icon="inline-start" />
              {t.add}
            </Button>
            <span
              className="text-sm text-muted-foreground"
              role={overflow ? "alert" : "status"}
            >
              {overflow ? text.batchLimit : count + " / " + pageLimit}
            </span>
            {count > 0 && (
              <Button
                variant="ghost"
                size="touch"
                onClick={() => {
                  batch.replace([], "image/jpeg", budget);
                  setOverflow(false);
                }}
              >
                {text.cancel}
              </Button>
            )}
          </div>
          <div className="grid min-w-0 gap-4 min-[440px]:grid-cols-2">
            <Choice
              label={t.paper}
              value={layout.paper}
              options={{
                A4: "A4",
                A5: "A5",
                Letter: "Letter",
                original: t.original,
              }}
              change={(paper) => setLayout({ ...layout, paper })}
            />
            <Choice
              label={t.orientation}
              value={layout.orientation}
              options={{
                auto: t.auto,
                portrait: t.portrait,
                landscape: t.landscape,
              }}
              change={(orientation) => setLayout({ ...layout, orientation })}
            />
            <Choice
              label={t.margin}
              value={String(layout.margin)}
              options={{ "0": "0", "5": "5", "10": "10", "20": "20" }}
              change={(v) => setLayout({ ...layout, margin: Number(v) })}
            />
            <Choice
              label={t.limit}
              value={String(limit)}
              options={Object.fromEntries(
                [500000, 1000000, 2000000, 5000000, 10000000, 20000000].map(
                  (n) => [String(n), formatSize(n, locale)],
                ),
              )}
              change={(v) => {
                setLimit(Number(v));
                batch.reprocess("image/jpeg", pageBudget(Number(v), count));
              }}
            />
          </div>
          {ready && (
            <Result
              key={revision}
              entries={entries}
              layout={layout}
              limit={limit}
              locale={locale}
              text={text}
            />
          )}
          {count > 0 && (
            <ol className="divide-y">
              {entries.map(({ id, file, state, editor, thumbnail }, i) => {
                const label = pdfLabels[locale].page + " " + (i + 1);
                const transparency = state.status === "confirmTransparency";
                return (
                  <li
                    key={id}
                    data-page={i}
                    className={
                      "grid min-w-0 gap-2 py-3 " +
                      (target === i ? "bg-accent" : "")
                    }
                  >
                    <div className="flex items-center gap-2">
                      <Button
                        size="icon-touch"
                        variant="ghost"
                        className="touch-none cursor-grab"
                        aria-label={t.move + " · " + label}
                        disabled={count < 2}
                        onPointerDown={(e) => {
                          if (e.button === 0)
                            e.currentTarget.setPointerCapture(e.pointerId);
                        }}
                        onPointerMove={(e) => {
                          if (!e.currentTarget.hasPointerCapture(e.pointerId))
                            return;
                          const row = document
                            .elementFromPoint(e.clientX, e.clientY)
                            ?.closest<HTMLElement>("li[data-page]");
                          setTarget(row ? Number(row.dataset.page) : undefined);
                          if (e.clientY < 50 || e.clientY > innerHeight - 50)
                            window.scrollBy(0, e.clientY < 50 ? -20 : 20);
                        }}
                        onPointerUp={() => {
                          if (target !== undefined) batch.move(i, target);
                          setTarget(undefined);
                        }}
                        onLostPointerCapture={() => setTarget(undefined)}
                        onKeyDown={(e) => {
                          if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                            e.preventDefault();
                            batch.move(i, i + (e.key === "ArrowUp" ? -1 : 1));
                          }
                        }}
                      >
                        <GripVertical />
                      </Button>
                      {thumbnail && (
                        // eslint-disable-next-line @next/next/no-img-element -- Local page thumbnail
                        <img
                          src={thumbnail}
                          className="size-14 object-contain"
                          alt=""
                          loading="lazy"
                        />
                      )}
                      <div className="min-w-0 text-sm wrap-anywhere">
                        <strong>{label}</strong>
                        <br />
                        <bdi>{file.name}</bdi>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-1">
                      <Button
                        variant="outline"
                        size="icon-touch"
                        aria-label={t.up + " · " + label}
                        disabled={i === 0}
                        onClick={() => batch.move(i, i - 1)}
                      >
                        <ArrowUp />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon-touch"
                        aria-label={t.down + " · " + label}
                        disabled={i === count - 1}
                        onClick={() => batch.move(i, i + 1)}
                      >
                        <ArrowDown />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-touch"
                        aria-label={t.remove + " · " + label}
                        onClick={() => {
                          batch.remove(id, pageBudget(limit, count - 1));
                          setOverflow(false);
                        }}
                      >
                        <Trash2 />
                      </Button>
                      {editor && (
                        <CropControls
                          name={file.name}
                          source={editor}
                          locale={locale}
                          onApply={(history) =>
                            batch.edit(id, history, "image/jpeg", budget)
                          }
                        />
                      )}
                    </div>
                    {(state.status === "queued" ||
                      state.status === "processing") && (
                      <p role="status">{text.processing}</p>
                    )}
                    {state.status === "error" && (
                      <p role="alert">
                        {state.code === "limitUnreachable"
                          ? t.failed
                          : text.errors[state.code]
                              .replace("{format}", "JPEG")
                              .replace("{limit}", formatSize(budget, locale))}
                      </p>
                    )}
                    {(transparency || state.status === "confirmAnimation") && (
                      <>
                        <p>
                          {transparency ? text.transparency : text.animation}
                        </p>
                        <Button
                          size="touch"
                          variant="outline"
                          onClick={() =>
                            batch.confirm(id, "image/jpeg", budget)
                          }
                        >
                          {transparency ? text.confirm : text.confirmAnimation}
                        </Button>
                      </>
                    )}
                  </li>
                );
              })}
            </ol>
          )}
        </Card>
        {help}
        {count === 0 && children}
      </main>
    </>
  );
}
