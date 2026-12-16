"use client";
import { FilePickerButton } from "./file-picker-button";
import { ToolMain } from "./tool-main";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Download,
  Fullscreen,
  ImagePlus,
  ShieldCheck,
  Scissors,
  X,
  LoaderCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardDescription,
} from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cleanPhoto, hasGpsTag } from "@/lib/image-processing/photo-privacy";
import { checkPhoto } from "@/lib/image-processing/still-photo";
import { cutout } from "@/lib/image-processing/background";
import { PdfPreview } from "./pdf-preview";
import { privacyCopy } from "./privacy-copy";
import { backgroundCopy } from "./background-copy";
import { cropLabels } from "./crop-labels";
import { HasLocalFiles } from "./workspace-link";
import { formatSize } from "./format-size";
import type { Dictionary } from "./dictionaries";
import type { Locale } from "./locales";

type Photo = { file: File; url: string };
function usePhoto() {
  const [photo, set] = useState<Photo>();
  useEffect(
    () => () => {
      if (photo) URL.revokeObjectURL(photo.url);
    },
    [photo],
  );
  return [
    photo,
    (file?: File) =>
      set(file ? { file, url: URL.createObjectURL(file) } : undefined),
  ] as const;
}

export function PhotoExportTool({
  privacy,
  locale,
  text,
  header,
  help,
  children,
}: {
  privacy: boolean;
  locale: Locale;
  text: Dictionary["photo"];
  header: ReactNode;
  help: ReactNode;
  children: ReactNode;
}) {
  const copy = privacyCopy[locale];
  const t = privacy
    ? { ...copy, pixels: backgroundCopy[locale].pixels }
    : backgroundCopy[locale];
  const [tags, setTags] = useState<"none" | "gps" | "exif">("none");
  const Action = privacy ? ShieldCheck : Scissors;
  const picker = useRef<HTMLInputElement>(null);
  const [source, setSource] = usePhoto();
  const [result, setResult] = usePhoto();
  const [original, showOriginal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const job = useRef<AbortController | null>(null);
  useEffect(() => () => job.current?.abort(), []);
  function cancel() {
    job.current?.abort();
    job.current = null;
    setBusy(false);
  }
  async function processPhoto(file: File, selecting: boolean) {
    cancel();
    const controller = new AbortController();
    job.current = controller;
    const signal = controller.signal;
    setBusy(true);
    setError("");
    try {
      if (selecting) {
        let exif = false,
          gps = false;
        const issue = await checkPhoto(
          file,
          privacy
            ? (block) => {
                exif = true;
                gps ||= hasGpsTag(block);
              }
            : undefined,
        );
        signal.throwIfAborted();
        if (issue) {
          setError(issue === "pixels" ? t.pixels : text.errors[issue]);
          return;
        }
        setTags(gps ? "gps" : exif ? "exif" : "none");
        setSource(file);
        setResult();
      } else {
        const png = await (privacy ? cleanPhoto : cutout)(file, signal);
        signal.throwIfAborted();
        if (typeof png === "string") {
          setError(png === "empty" ? backgroundCopy[locale].empty : t[png]);
          return;
        }
        setResult(
          new File(
            [png],
            privacy
              ? "photo.png"
              : file.name.replace(/\.[^.]*$/, "") + "-transparent.png",
            { type: "image/png" },
          ),
        );
        showOriginal(false);
      }
    } catch {
      if (!signal.aborted)
        setError(selecting ? text.errors.invalidImage : t.failed);
    } finally {
      if (!signal.aborted) {
        job.current = null;
        setBusy(false);
      }
    }
  }
  const photo = original || !result ? source : result;
  const label =
    photo === source
      ? text.before
      : text.readyOutput.replace("{format}", "PNG");
  return (
    <>
      <HasLocalFiles value={!!source}>{header}</HasLocalFiles>
      <ToolMain>
        <div className="border-l-4 border-primary pl-5 sm:pl-8">
          <h1 className="max-w-2xl text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl">
            {t.title}
          </h1>
          {!source && (
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-foreground/80">
              {t.description}
            </p>
          )}
        </div>
        <Card className="mt-8">
          <CardHeader>
            <CardDescription>{t.hint} · JPG, PNG, WebP</CardDescription>
            <Input
              ref={picker}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              hidden
              disabled={busy}
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) void processPhoto(file, true);
              }}
            />
          </CardHeader>
          {photo && (
            <CardContent className="grid min-w-0 gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                {result ? (
                  <ToggleGroup
                    type="single"
                    value={original ? "original" : "result"}
                    variant="outline"
                    size="touch"
                    aria-label={cropLabels[locale].compare}
                    onValueChange={(v) => {
                      if (v) showOriginal(v === "original");
                    }}
                  >
                    <ToggleGroupItem value="original">
                      {text.before}
                    </ToggleGroupItem>
                    <ToggleGroupItem value="result">PNG</ToggleGroupItem>
                  </ToggleGroup>
                ) : (
                  <span>{text.before}</span>
                )}
                <span className="text-sm tabular-nums text-muted-foreground">
                  {formatSize(photo.file.size, locale)}
                </span>
              </div>
              {privacy && !busy && (
                <p role="status" className="text-sm font-medium">
                  {result && !original ? copy.done : copy[tags]}
                </p>
              )}
              <PdfPreview
                source={{ url: photo.url }}
                label={label}
                locale={locale}
                text={text}
              >
                <Button
                  variant="preview"
                  size="preview"
                  className="transparency-grid h-64 sm:h-80"
                  aria-label={text.openPreview.replace("{photo}", label)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- Local object URL */}
                  <img
                    src={photo.url}
                    alt={label}
                    className="size-full object-contain"
                  />
                  <Fullscreen className="absolute right-3 bottom-3" />
                </Button>
              </PdfPreview>
            </CardContent>
          )}
          {error && (
            <CardContent role="alert" className="text-destructive">
              {error}
            </CardContent>
          )}
          <CardFooter className="flex flex-wrap items-center gap-2">
            {busy ? (
              <>
                <span role="status" className="flex items-center gap-2">
                  <LoaderCircle className="size-4 motion-safe:animate-spin" />
                  {text.processing}
                </span>
                <Button variant="outline" size="touch" onClick={cancel}>
                  {text.cancel}
                </Button>
              </>
            ) : (
              <>
                {result ? (
                  <Button asChild size="touch">
                    <a download={result.file.name} href={result.url}>
                      <Download data-icon="inline-start" />
                      {text.save.replace("{format}", "PNG")}
                    </a>
                  </Button>
                ) : (
                  source && (
                    <Button
                      size="touch"
                      onClick={() => processPhoto(source.file, false)}
                    >
                      <Action data-icon="inline-start" />
                      {t.menu}
                    </Button>
                  )
                )}
                <FilePickerButton
                  hasFiles={Boolean(source)}
                  onClick={() => picker.current?.click()}
                >
                  <ImagePlus data-icon="inline-start" />
                  {text.choose}
                </FilePickerButton>
                {source && (
                  <Button
                    variant="ghost"
                    size="icon-touch"
                    aria-label={cropLabels[locale].reset}
                    onClick={() => {
                      setSource();
                      setResult();
                      setError("");
                    }}
                  >
                    <X />
                  </Button>
                )}
              </>
            )}
          </CardFooter>
        </Card>
        {source ? help : children}
      </ToolMain>
    </>
  );
}
