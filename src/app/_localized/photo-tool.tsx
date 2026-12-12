"use client";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEffect, useId, useRef, useState } from "react";
import {
  MAX_OUTPUT_BYTES,
  outputExtensions,
  type OutputMime,
  imageFormats,
  prepareImage,
  type ImageError,
} from "../../lib/image-processing";
import type { Dictionary } from "./dictionaries";
import type { Locale } from "./locales";
import { PhotoPreview, type PreviewPhoto } from "./photo-preview";

type State =
  | { status: "idle" }
  | { status: "processing" }
  | { status: "confirmTransparency" | "confirmAnimation" }
  | { status: "unchanged" }
  | { status: "ready"; result: PreviewPhoto }
  | { status: "error"; code: Exclude<ImageError, "cancelled"> };

const limitPresets = [MAX_OUTPUT_BYTES, 500_000, 1_000_000, 5_000_000];
const bytesPerUnit = { kb: 1_000, mb: 1_000_000 };
type LimitUnit = keyof typeof bytesPerUnit;
type SizeLimit = { preset: string; value: string; unit: LimitUnit };

function getLimitBytes({ preset, value, unit }: SizeLimit) {
  if (preset !== "custom") return Number(preset);

  const amount = value.trim();
  const pattern = unit === "kb" ? /^(\d+)$/ : /^(\d*)(?:[.,](\d+))?$/;
  const match = pattern.exec(amount);
  if (!amount || !match) return undefined;

  const [, whole, fraction = ""] = match;
  // Truncate fractional bytes without multiplying a floating-point decimal.
  const bytes =
    Number(whole) * bytesPerUnit[unit] +
    Number(fraction.slice(0, 6).padEnd(6, "0"));
  if (
    bytes < 100_000 ||
    bytes > 10_000_000 ||
    (bytes === 10_000_000 && /[1-9]/.test(fraction.slice(6)))
  ) {
    return undefined;
  }
  return bytes;
}

function makeThumbnail(bitmap: ImageBitmap, maxEdge = 320) {
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) return undefined;
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  try {
    return canvas.toDataURL();
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

export function PhotoTool({
  text,
  locale,
}: {
  text: Dictionary["photo"];
  locale: Locale;
}) {
  const [state, setState] = useState<State>({ status: "idle" });
  const [file, setFile] = useState<File>();
  const [output, setOutput] = useState<OutputMime>("image/jpeg");
  const consents = useRef({
    firstFrame: false,
    flattenTransparency: false,
  });
  const format = imageFormats[output];
  const formatId = useId();
  const limitId = useId();
  const [sizeLimit, setSizeLimit] = useState<SizeLimit>({
    preset: String(MAX_OUTPUT_BYTES),
    value: "",
    unit: "mb",
  });
  const limitBytes = getLimitBytes(sizeLimit);
  const invalidLimit = limitBytes === undefined;

  const unitLabels = { kb: text.kilobytes, mb: text.megabytes };

  function formatLimit(bytes: number, unit: LimitUnit) {
    const amount = new Intl.NumberFormat(locale, {
      maximumFractionDigits: 6,
    }).format(bytes / bytesPerUnit[unit]);
    return `${amount} ${unitLabels[unit]}`;
  }

  const limitLabel = invalidLimit
    ? ""
    : formatLimit(
        limitBytes,
        sizeLimit.preset === "custom"
          ? sizeLimit.unit
          : limitBytes < bytesPerUnit.mb
            ? "kb"
            : "mb",
      );
  const [original, setOriginal] = useState<PreviewPhoto>();
  const input = useRef<HTMLInputElement>(null);
  const picker = useRef<HTMLButtonElement>(null);
  const active = useRef<{
    controller?: AbortController;
    originalUrl?: string;
    resultUrl?: string;
  }>({});
  const pending = useRef(Promise.resolve());

  useEffect(() => {
    const resources = active.current;
    return () => {
      resources.controller?.abort();
      if (resources.originalUrl) URL.revokeObjectURL(resources.originalUrl);
      if (resources.resultUrl) URL.revokeObjectURL(resources.resultUrl);
    };
  }, []);

  function changeLimit(next: SizeLimit) {
    setSizeLimit(next);
    const nextBytes = getLimitBytes(next);
    if (nextBytes !== limitBytes) {
      processPhoto(file, output, !original?.thumbnail, nextBytes);
    }
  }

  function select(nextFile?: File) {
    if (active.current.originalUrl)
      URL.revokeObjectURL(active.current.originalUrl);
    const url = nextFile ? URL.createObjectURL(nextFile) : undefined;
    active.current.originalUrl = url;
    setOriginal(nextFile && url ? { url, size: nextFile.size } : undefined);
    setFile(nextFile);
    setOutput("image/jpeg");
    consents.current = {
      firstFrame: false,
      flattenTransparency: false,
    };
    processPhoto(nextFile, "image/jpeg", true, limitBytes);
  }

  function processPhoto(
    source: File | undefined,
    target: OutputMime,
    needsPreview: boolean,
    maxOutputBytes: number | undefined,
  ) {
    active.current.controller?.abort();
    if (active.current.resultUrl) {
      URL.revokeObjectURL(active.current.resultUrl);
      active.current.resultUrl = undefined;
    }
    if (!source || maxOutputBytes === undefined) {
      setState({ status: "idle" });
      return;
    }

    const permissions = { ...consents.current };
    const controller = new AbortController();
    active.current.controller = controller;
    setState({ status: "processing" });

    pending.current = pending.current.then(async () => {
      if (controller.signal.aborted) return;
      const result = await prepareImage(source, {
        ...permissions,
        output: target,
        maxOutputBytes,
        onInspected: (info) => {
          setOriginal(
            (photo) => photo && { ...photo, format: imageFormats[info.mime] },
          );
        },
        signal: controller.signal,
        onDecoded: needsPreview
          ? (bitmap, info) => {
              let thumbnail: string | undefined;
              let previewUrl: string | undefined;
              try {
                thumbnail = makeThumbnail(bitmap);
                if (
                  info.animated ||
                  info.mime === "image/heic" ||
                  info.mime === "image/heif"
                ) {
                  previewUrl = makeThumbnail(bitmap, 1024) ?? thumbnail;
                }
              } catch {
                // The format is still known even if thumbnail generation fails.
              }
              setOriginal(
                (photo) => photo && { ...photo, thumbnail, previewUrl },
              );
            }
          : undefined,
      });
      if (controller.signal.aborted) return;

      if (result.status === "ready") {
        if (result.unchanged) {
          setState({ status: "unchanged" });
          return;
        }

        const { blob } = result;
        const url = URL.createObjectURL(blob);
        active.current.resultUrl = url;
        setState({
          status: "ready",
          result: {
            url,
            size: blob.size,
            thumbnail: url,
            format: imageFormats[target],
          },
        });
      } else if (result.status !== "error") {
        setState({ status: result.status });
      } else if (result.code !== "cancelled") {
        setState({ status: "error", code: result.code });
      }
    });
  }

  const confirmation = {
    confirmTransparency: [text.transparency, text.confirm],
    confirmAnimation: [text.animation, text.confirmAnimation],
  };
  const prompt =
    state.status === "confirmTransparency" ||
    state.status === "confirmAnimation"
      ? confirmation[state.status]
      : undefined;

  const action =
    "h-auto min-h-11 rounded-md px-4 py-2.5 text-base whitespace-normal";

  return (
    <Card className="mt-8 block min-w-0 border border-border p-4 text-base ring-0 sm:p-6">
      <input
        ref={input}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,.avif,.gif,.bmp,.heic,.heif,image/jpeg,image/png,image/webp,image/avif,image/gif,image/bmp,image/heic,image/heif"
        hidden
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (file) select(file);
        }}
      />
      <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
        <Button
          ref={picker}
          type="button"
          variant="secondary"
          className="h-auto min-h-10 max-w-full rounded-md px-3 py-2.5 whitespace-normal"
          aria-describedby="photo-file-status photo-limit"
          onClick={() => input.current?.click()}
        >
          {text.choose}
        </Button>
        <span
          id="photo-file-status"
          aria-live="polite"
          className="min-w-0 text-sm wrap-anywhere text-stone-600"
        >
          {file ? <bdi>{file.name}</bdi> : text.noFile}
        </span>
      </div>
      <p id="photo-limit" className="mt-2 text-sm text-muted-foreground">
        {text.supportedFormats}
        {!invalidLimit && ` · ${text.limit.replace("{limit}", limitLabel)}`}
      </p>
      <div className="mt-3 flex flex-wrap items-end gap-3 text-sm">
        <div className="grid gap-1">
          <label htmlFor={limitId}>{text.sizeLimit}</label>
          <Select
            value={sizeLimit.preset}
            onValueChange={(preset) => changeLimit({ ...sizeLimit, preset })}
          >
            <SelectTrigger id={limitId}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper" align="start">
              {limitPresets.map((bytes) => (
                <SelectItem key={bytes} value={String(bytes)}>
                  {formatLimit(bytes, bytes < bytesPerUnit.mb ? "kb" : "mb")}
                </SelectItem>
              ))}
              <SelectItem value="custom">{text.customLimit}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {sizeLimit.preset === "custom" && (
          <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-end gap-1">
            <div className="grid min-w-0 gap-1">
              <label htmlFor={`${limitId}-value`}>{text.customValue}</label>
              <Input
                id={`${limitId}-value`}
                type="text"
                inputMode={sizeLimit.unit === "mb" ? "decimal" : "numeric"}
                aria-invalid={invalidLimit}
                aria-describedby={invalidLimit ? `${limitId}-error` : undefined}
                value={sizeLimit.value}
                onChange={(event) =>
                  changeLimit({
                    ...sizeLimit,
                    value: event.currentTarget.value,
                  })
                }
              />
            </div>
            <Select
              value={sizeLimit.unit}
              onValueChange={(unit) =>
                changeLimit({ ...sizeLimit, unit: unit as LimitUnit })
              }
            >
              <SelectTrigger aria-label={text.limitUnit}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper" align="end">
                <SelectItem value="kb">{unitLabels.kb}</SelectItem>
                <SelectItem value="mb">{unitLabels.mb}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}
      </div>
      {invalidLimit && (
        <p
          id={`${limitId}-error`}
          role="status"
          className="mt-2 text-sm text-destructive"
        >
          {text.invalidLimit}
        </p>
      )}
      {original && (
        <PhotoPreview
          key={original.url}
          original={original}
          state={
            state.status === "ready" ||
            state.status === "unchanged" ||
            state.status === "processing" ||
            state.status === "error"
              ? state
              : { status: "waiting" }
          }
          outputFormat={format}
          limitLabel={limitLabel}
          text={text}
          locale={locale}
        />
      )}
      {file && (
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <div className="grid gap-1 text-sm">
            <label id={`${formatId}-label`} htmlFor={formatId}>
              {text.outputFormat}
            </label>
            <Select
              value={output}
              onValueChange={(value) => {
                const target = value as OutputMime;
                setOutput(target);
                processPhoto(file, target, !original?.thumbnail, limitBytes);
              }}
            >
              <SelectTrigger
                id={formatId}
                aria-labelledby={`${formatId}-label`}
                className={`w-full bg-background ${action} data-[size=default]:h-auto`}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent
                position="popper"
                side="bottom"
                sideOffset={4}
                align="start"
                className="min-w-[max(9rem,var(--radix-select-trigger-width))]"
              >
                {Object.keys(outputExtensions).map((mime) => (
                  <SelectItem key={mime} value={mime}>
                    {imageFormats[mime as OutputMime]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {state.status === "ready" && (
            <Button asChild className={`w-full sm:w-auto ${action}`}>
              <a
                href={state.result.url}
                download={`fit-to-attach.${outputExtensions[output]}`}
              >
                {text.save.replace("{format}", format)}
              </a>
            </Button>
          )}
        </div>
      )}
      <div role="status" aria-live="polite">
        {prompt && <p className="mt-4">{prompt[0]}</p>}
      </div>
      {state.status === "error" && (
        <Alert variant="destructive" className="mt-4">
          {text.errors[state.code]
            .replace("{format}", format)
            .replace("{limit}", limitLabel)}
        </Alert>
      )}
      {prompt && (
        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            type="button"
            className={action}
            onClick={() => {
              if (state.status === "confirmAnimation")
                consents.current.firstFrame = true;
              if (state.status === "confirmTransparency")
                consents.current.flattenTransparency = true;
              processPhoto(file, output, !original?.thumbnail, limitBytes);
            }}
          >
            {prompt[1]}
          </Button>
          <Button
            type="button"
            variant="outline"
            className={`${action} border-stone-400`}
            onClick={() => {
              select();
              picker.current?.focus();
            }}
          >
            {text.cancel}
          </Button>
        </div>
      )}
    </Card>
  );
}
