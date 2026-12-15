import { PdfPreview } from "./pdf-preview";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Fullscreen, LoaderCircle, X } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Dictionary } from "./dictionaries";
import { formatSize } from "./format-size";
import type { Locale } from "./locales";

export type PreviewPhoto = {
  url: string;
  size: number;
  dimensions?: { width: number; height: number };
  thumbnail?: string;
  format?: string;
  previewUrl?: string;
};

type PreviewState =
  | { status: "processing" | "waiting" | "error" | "unchanged" }
  | { status: "ready"; result: PreviewPhoto };

export function PhotoPreview({
  fullscreen,
  original,
  state,
  outputFormat,
  limitLabel,
  text,
  locale,
}: {
  fullscreen: boolean;
  original: PreviewPhoto;
  state: PreviewState;
  outputFormat: string;
  limitLabel: string;
  text: Dictionary["photo"];
  locale: Locale;
}) {
  function photoCard(label: string, photo?: PreviewPhoto, format?: string) {
    const trigger = photo?.thumbnail && (
      <Button
        type="button"
        variant="preview"
        size="preview"
        aria-label={text.openPreview.replace("{photo}", label)}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- Local image URL */}
        <img
          src={photo.thumbnail}
          alt=""
          decoding="async"
          className="size-full object-contain"
        />
        <span
          aria-hidden="true"
          className="absolute top-2 right-2 grid size-7 place-items-center rounded-md bg-background text-foreground"
        >
          <Fullscreen className="size-4" aria-hidden="true" />
        </span>
      </Button>
    );
    return (
      <Card size="sm" className="min-w-0 gap-1.5 p-2 [overflow-wrap:anywhere]">
        <h3 className="font-semibold">{label}</h3>
        {photo && trigger ? (
          fullscreen ? (
            <PdfPreview
              source={{ url: photo.previewUrl ?? photo.url }}
              label={label}
              text={text}
              locale={locale}
            >
              {trigger}
            </PdfPreview>
          ) : (
            <Dialog>
              <DialogTrigger asChild>{trigger}</DialogTrigger>
              <DialogContent
                aria-describedby={undefined}
                className="max-h-[calc(100dvh-2rem)] grid-cols-[minmax(0,1fr)] overflow-auto sm:max-w-3xl"
              >
                <div className="flex items-center justify-between gap-2">
                  <DialogTitle className="wrap-anywhere">{label}</DialogTitle>
                  <DialogClose asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-touch"
                      aria-label={text.closePreview}
                    >
                      <X aria-hidden="true" />
                    </Button>
                  </DialogClose>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element -- Local image URL */}
                <img
                  src={photo.previewUrl ?? photo.url}
                  alt={label}
                  decoding="async"
                  className="mx-auto max-h-[70dvh] max-w-full object-contain"
                />
              </DialogContent>
            </Dialog>
          )
        ) : (
          <div className="grid h-24 place-items-center rounded-lg bg-muted p-1 text-center text-xs text-muted-foreground sm:h-32">
            {state.status === "processing" && !photo && (
              <LoaderCircle
                aria-hidden="true"
                className="size-5 motion-safe:animate-spin"
              />
            )}
            {state.status === "error" && photo && text.previewUnavailable}
          </div>
        )}
        <p className="min-h-5 text-xs tabular-nums text-muted-foreground">
          {photo && (
            <>
              {format && `${format} · `}
              {formatSize(photo.size, locale)}
              {photo.dimensions && (
                <span className="block">
                  {photo.dimensions.width} × {photo.dimensions.height} px
                </span>
              )}
            </>
          )}
        </p>
      </Card>
    );
  }

  const unchanged = state.status === "unchanged";
  const result = state.status === "ready" ? state.result : undefined;
  const larger = !!result && result.size > original.size;

  return (
    <>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:gap-3">
        {photoCard(text.before, original, original.format)}
        {!unchanged &&
          photoCard(
            text.readyOutput.replace("{format}", outputFormat),
            result,
            result?.format,
          )}
      </div>
      <div role="status" aria-live="polite">
        <span className="sr-only">
          {state.status === "processing" && text.processing}
          {result && (
            <>
              {result.format} · {formatSize(result.size, locale)}
            </>
          )}
        </span>
        {unchanged && (
          <p className="mt-2 text-sm">
            {text.unchanged.replace("{limit}", limitLabel)}
          </p>
        )}
        {larger && (
          <p className="mt-2 text-sm text-muted-foreground">
            {text.largerThanOriginal
              .replace("{format}", outputFormat)
              .replace("{limit}", limitLabel)}
          </p>
        )}
      </div>
    </>
  );
}
