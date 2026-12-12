import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Fullscreen, X } from "lucide-react";
import { type MouseEvent, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { Dictionary } from "./dictionaries";
import type { Locale } from "./locales";

export type PreviewPhoto = {
  url: string;
  size: number;
  thumbnail?: string;
  format?: string;
  previewUrl?: string;
};

type PreviewState =
  | { status: "processing" | "waiting" | "error" | "unchanged" }
  | { status: "ready"; result: PreviewPhoto };

const frame =
  "flex h-24 w-full min-w-0 items-center justify-center rounded-md bg-muted sm:h-32";

export function formatSize(bytes: number, locale: Locale) {
  const divisor = bytes >= 1_000_000 ? 1_000_000 : bytes >= 1_000 ? 1_000 : 1;
  const unit =
    divisor === 1_000_000
      ? "megabyte"
      : divisor === 1_000
        ? "kilobyte"
        : "byte";
  return new Intl.NumberFormat(locale, {
    style: "unit",
    unit,
    unitDisplay: "short",
    maximumFractionDigits: 2,
  }).format(bytes / divisor);
}

function isBackdrop(event: MouseEvent<HTMLDialogElement>) {
  if (event.target !== event.currentTarget) return false;
  const rect = event.currentTarget.getBoundingClientRect();
  return (
    event.clientX < rect.left ||
    event.clientX >= rect.right ||
    event.clientY < rect.top ||
    event.clientY >= rect.bottom
  );
}

export function PhotoPreview({
  original,
  state,
  outputFormat,
  limitLabel,
  text,
  locale,
}: {
  original: PreviewPhoto;
  state: PreviewState;
  outputFormat: string;
  limitLabel: string;
  text: Dictionary["photo"];
  locale: Locale;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const backdropPressed = useRef(false);
  const [expanded, setExpanded] = useState<{ url: string; label: string }>();

  function closePreview() {
    backdropPressed.current = false;
    dialog.current?.close();
    setExpanded(undefined);
    trigger.current?.focus();
  }

  function photoCard(label: string, photo?: PreviewPhoto, format?: string) {
    return (
      <Card size="sm" className="min-w-0 gap-1.5 p-2 [overflow-wrap:anywhere]">
        <h3 className="font-semibold">{label}</h3>
        {photo?.thumbnail ? (
          <Button
            type="button"
            variant="ghost"
            className={`${frame} relative cursor-pointer p-0`}
            aria-label={text.openPreview.replace("{photo}", label)}
            aria-haspopup="dialog"
            onClick={(event) => {
              trigger.current = event.currentTarget;
              flushSync(() =>
                setExpanded({ url: photo.previewUrl ?? photo.url, label }),
              );
              dialog.current?.showModal();
            }}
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
        ) : (
          <div
            className={`${frame} p-1 text-center text-xs text-muted-foreground`}
          >
            {state.status === "processing" && !photo && (
              <span
                aria-hidden="true"
                className="size-5 rounded-full border-2 border-current border-r-transparent motion-safe:animate-spin"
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
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-3xl overflow-auto rounded-xl border bg-card p-4 text-card-foreground backdrop:bg-black/60"
        onPointerDown={(event) => {
          backdropPressed.current = isBackdrop(event);
        }}
        onClick={(event) => {
          const startedOnBackdrop = backdropPressed.current;
          backdropPressed.current = false;
          if (startedOnBackdrop && isBackdrop(event)) closePreview();
        }}
        onCancel={(event) => {
          event.preventDefault();
          closePreview();
        }}
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 id={titleId} className="font-semibold">
            {expanded?.label}
          </h2>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-11"
            aria-label={text.closePreview}
            onClick={closePreview}
          >
            <X className="size-5" aria-hidden="true" />
          </Button>
        </div>
        {expanded && (
          // eslint-disable-next-line @next/next/no-img-element -- Local image URL
          <img
            src={expanded.url}
            alt={expanded.label}
            decoding="async"
            className="mx-auto max-h-[70dvh] max-w-full object-contain"
          />
        )}
      </dialog>
    </>
  );
}
