"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Download,
  ImagePlus,
  ScanFace,
  RotateCcw,
  Fullscreen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { prepareImage } from "@/lib/image-processing";
import { decodePhoto } from "@/lib/image-processing/still-photo";
import {
  portraitFrame,
  portraitSize,
  portraitLimit,
  panPortrait,
  type Preset,
} from "@/lib/image-processing/id-photo";
import type { Crop, Size } from "@/lib/image-processing/crop";
import { ToolHeading, ToolMain } from "./tool-main";
import { HasLocalFiles } from "./workspace-link";
import { Choice } from "./choice";
import { ConfirmReplacement } from "./confirm-replacement";
import { EditorPreview } from "./editor-preview";
import { FilePickerButton } from "./file-picker-button";
import { PdfPreview } from "./pdf-preview";
import { backgroundCopy } from "./background-copy";
import { cropLabels } from "./crop-labels";
import { formatSize } from "./format-size";
import type { idPhotoCopy } from "./id-photo-copy";
import type { Dictionary } from "./dictionaries";
import type { Locale } from "./locales";

type Portrait = Size & { file: File };
type Position = { x: number; y: number };
const arrows: Record<string, Position> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
};

export function IdPhotoTool({
  locale,
  copy,
  text,
  children,
  header,
  help,
}: {
  locale: Locale;
  copy: (typeof idPhotoCopy)[Locale];
  text: Dictionary["photo"];
  children: ReactNode;
  header: ReactNode;
  help: ReactNode;
}) {
  const labels = cropLabels[locale];
  const [source, setSource] = useState<Portrait & { url: string }>();
  const [pending, setPending] = useState<Portrait>();
  const [output, setOutput] = useState<{ url: string; bytes: number }>();
  const [preset, setPreset] = useState<Preset>("square");
  const [width, setWidth] = useState("600");
  const [height, setHeight] = useState("600");
  const [kb, setKb] = useState("200");
  const [zoom, setZoom] = useState(100);
  const [center, setCenter] = useState<Position>();
  const [guides, setGuides] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const job = useRef<AbortController | null>(null);
  const drag = useRef<(Position & { frame: Crop }) | null>(null);
  useEffect(() => () => job.current?.abort(), []);
  useEffect(
    () => () => {
      if (source) URL.revokeObjectURL(source.url);
    },
    [source],
  );
  useEffect(
    () => () => {
      if (output) URL.revokeObjectURL(output.url);
    },
    [output],
  );

  const size = portraitSize(preset, width, height);
  const bytes = portraitLimit(kb);
  const frame =
    source && size ? portraitFrame(source, size, zoom, center) : undefined;

  function invalidate() {
    setOutput(undefined);
    setError("");
    setConfirm(false);
  }
  function reset() {
    invalidate();
    setCenter(undefined);
    setZoom(100);
  }
  function replace(next: Portrait) {
    reset();
    setSource({ ...next, url: URL.createObjectURL(next.file) });
  }
  async function processPortrait(file?: File) {
    if (job.current) return;
    const controller = new AbortController();
    job.current = controller;
    const { signal } = controller;
    setBusy(true);
    setError("");
    drag.current = null;
    try {
      if (file) {
        const bitmap = await decodePhoto(file);
        if (typeof bitmap === "string") {
          if (!signal.aborted)
            setError(
              bitmap === "pixels"
                ? backgroundCopy[locale].pixels
                : text.errors[bitmap],
            );
          return;
        }
        const next = { file, width: bitmap.width, height: bitmap.height };
        bitmap.close();
        if (signal.aborted) return;
        if (source) setPending(next);
        else replace(next);
      } else if (source && frame && size && bytes) {
        const result = await prepareImage(source.file, {
          crop: frame,
          resize: { mode: "stretch", ...size },
          flattenTransparency: confirm,
          maxOutputBytes: bytes,
          signal,
        });
        if (signal.aborted) return;
        if (result.status === "confirmTransparency") {
          setConfirm(true);
          return;
        }
        if (result.status === "ready") {
          setConfirm(false);
          setOutput({
            url: URL.createObjectURL(result.blob),
            bytes: result.blob.size,
          });
        } else if (result.status === "error" && result.code !== "cancelled")
          setError(
            text.errors[result.code].replace(
              "{limit}",
              kb + " " + text.kilobytes,
            ),
          );
        else setError(text.errors.invalidImage);
      }
    } catch {
      if (!signal.aborted) setError(text.errors.encodingFailed);
    } finally {
      if (!signal.aborted) {
        job.current = null;
        setBusy(false);
      }
    }
  }
  return (
    <>
      <HasLocalFiles value={!!source || busy}>{header}</HasLocalFiles>
      <ToolMain>
        <ToolHeading
          title={copy.title}
          description={copy.description}
          active={!!source}
        />
        <Card className="mt-8 gap-4 p-4 sm:p-6">
          <Input
            ref={input}
            type="file"
            hidden
            accept="image/jpeg,image/png,image/webp"
            disabled={busy}
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) void processPortrait(file);
            }}
          />
          <p className="text-sm text-muted-foreground">
            JPG, PNG, WebP · ≤ 16 MP · ≤ 32 MiB
          </p>
          <FilePickerButton
            ref={opener}
            className="w-fit"
            disabled={busy}
            hasFiles={!!source}
            onClick={() => input.current?.click()}
          >
            <ImagePlus data-icon="inline-start" />
            {text.choose}
          </FilePickerButton>
          <ConfirmReplacement
            open={!!pending}
            opener={opener}
            title={copy.replace}
            confirm={copy.confirm}
            cancel={text.cancel}
            dismiss={() => setPending(undefined)}
            accept={() => {
              if (pending) replace(pending);
            }}
          />
          {source && (
            <fieldset className="grid min-w-0 gap-4" disabled={busy}>
              <Choice<Preset>
                label={copy.dimensions}
                value={preset}
                options={{
                  square: "600 × 600 px",
                  portrait: "413 × 531 px",
                  custom: copy.custom,
                }}
                change={(v) => {
                  if (!busy) {
                    reset();
                    setPreset(v);
                  }
                }}
              />
              {preset === "custom" && (
                <div className="grid grid-cols-2 gap-3">
                  <label className="grid gap-1">
                    {labels.width} (px)
                    <Input
                      value={width}
                      inputMode="numeric"
                      onChange={(e) => {
                        reset();
                        setWidth(e.target.value);
                      }}
                    />
                  </label>
                  <label className="grid gap-1">
                    {labels.height} (px)
                    <Input
                      value={height}
                      inputMode="numeric"
                      onChange={(e) => {
                        reset();
                        setHeight(e.target.value);
                      }}
                    />
                  </label>
                </div>
              )}
              <label className="grid gap-1">
                {text.sizeLimit} ({text.kilobytes})
                <Input
                  inputMode="numeric"
                  value={kb}
                  aria-invalid={!bytes}
                  onChange={(e) => {
                    invalidate();
                    setKb(e.target.value);
                  }}
                />
              </label>
              {(!size || !bytes) && (
                <p role="alert" className="text-destructive">
                  {copy.invalid}
                </p>
              )}
              {frame && size && (
                <>
                  <p className="text-muted-foreground">{copy.move}</p>
                  <div
                    role="application"
                    aria-label={copy.move}
                    tabIndex={busy ? -1 : 0}
                    className="relative mx-auto w-full touch-none cursor-grab overflow-hidden bg-white ring-1 ring-border focus-visible:outline-2 focus-visible:outline-ring"
                    style={{
                      aspectRatio: size.width / size.height,
                      maxWidth: Math.min(420, (460 * size.width) / size.height),
                    }}
                    onPointerDown={(e) => {
                      if (busy || e.button !== 0 || !e.isPrimary) return;
                      e.currentTarget.setPointerCapture(e.pointerId);
                      drag.current = { x: e.clientX, y: e.clientY, frame };
                    }}
                    onPointerMove={(e) => {
                      const start = drag.current;
                      if (
                        busy ||
                        !start ||
                        !e.isPrimary ||
                        !e.currentTarget.hasPointerCapture(e.pointerId)
                      )
                        return;
                      const r = e.currentTarget.getBoundingClientRect();
                      invalidate();
                      setCenter(
                        panPortrait(
                          source,
                          start.frame,
                          (e.clientX - start.x) / r.width,
                          (e.clientY - start.y) / r.height,
                        ),
                      );
                    }}
                    onLostPointerCapture={() => {
                      drag.current = null;
                    }}
                    onKeyDown={(e) => {
                      const delta = arrows[e.key];
                      if (busy || !delta) return;
                      e.preventDefault();
                      const step = e.shiftKey ? 0.1 : 0.02;
                      invalidate();
                      setCenter(
                        panPortrait(
                          source,
                          frame,
                          delta.x * step,
                          delta.y * step,
                        ),
                      );
                    }}
                  >
                    <EditorPreview
                      source={source}
                      frame={frame}
                      selectionOnly
                    />
                    {guides && (
                      <div
                        aria-hidden
                        className="pointer-events-none absolute inset-0"
                      >
                        <div className="absolute left-1/2 top-[9%] h-[65%] w-[56%] -translate-x-1/2 rounded-[50%] border-2 border-dashed border-white drop-shadow-[0_1px_2px_black]" />
                        <div className="absolute inset-x-0 top-[42%] border-t border-dashed border-white drop-shadow-[0_1px_1px_black]" />
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Button
                      variant={guides ? "secondary" : "outline"}
                      size="touch"
                      aria-pressed={guides}
                      onClick={() => setGuides(!guides)}
                    >
                      <ScanFace data-icon="inline-start" />
                      {copy.guide}
                    </Button>
                    <Button
                      variant="outline"
                      size="icon-touch"
                      aria-label={labels.reset}
                      title={labels.reset}
                      onClick={reset}
                    >
                      <RotateCcw />
                    </Button>
                  </div>
                  <div>
                    {labels.zoom} · {zoom}%
                    <Slider
                      min={100}
                      max={400}
                      step={5}
                      aria-label={labels.zoom}
                      value={[zoom]}
                      disabled={busy}
                      onValueChange={([n]) => {
                        invalidate();
                        setZoom(n);
                      }}
                    />
                  </div>
                  <p className="text-muted-foreground">{copy.answer}</p>
                </>
              )}
            </fieldset>
          )}
          {error && (
            <p role="alert" className="text-destructive">
              {error}
            </p>
          )}
          {busy ? (
            <div className="flex flex-wrap items-center gap-2">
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
            </div>
          ) : (
            source &&
            size &&
            bytes && (
              <>
                {confirm && <p role="status">{text.transparency}</p>}
                {output ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <span role="status" className="basis-full tabular-nums">
                      JPEG ·{" "}
                      <span className="whitespace-nowrap">
                        {size.width} × {size.height} px
                      </span>{" "}
                      · {formatSize(output.bytes, locale)}
                    </span>
                    <Button asChild size="touch">
                      <a href={output.url} download="id-photo.jpg">
                        <Download data-icon="inline-start" />
                        {text.save.replace("{format}", "JPEG")}
                      </a>
                    </Button>
                    <PdfPreview
                      source={{ url: output.url }}
                      label={copy.title}
                      locale={locale}
                      text={text}
                    >
                      <Button
                        size="icon-touch"
                        variant="outline"
                        aria-label={text.openPreview.replace("{photo}", "JPEG")}
                      >
                        <Fullscreen />
                      </Button>
                    </PdfPreview>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    <Button size="touch" onClick={() => void processPortrait()}>
                      {confirm ? text.confirm : copy.prepare}
                    </Button>
                    {confirm && (
                      <Button
                        size="touch"
                        variant="outline"
                        onClick={() => setConfirm(false)}
                      >
                        {text.cancel}
                      </Button>
                    )}
                  </div>
                )}
              </>
            )
          )}
        </Card>
        {source ? help : children}
      </ToolMain>
    </>
  );
}
