"use client";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEffect, useId, useRef, useState } from "react";
import {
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
    processPhoto(nextFile, "image/jpeg", true);
  }

  function processPhoto(
    source: File | undefined,
    target: OutputMime,
    needsPreview: boolean,
  ) {
    active.current.controller?.abort();
    if (active.current.resultUrl) {
      URL.revokeObjectURL(active.current.resultUrl);
      active.current.resultUrl = undefined;
    }
    if (!source) {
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
      <p id="photo-limit" className="mt-2 text-sm text-stone-600">
        {text.limit}
      </p>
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
                processPhoto(file, target, !original?.thumbnail);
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
          {text.errors[state.code].replace("{format}", format)}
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
              processPhoto(file, output, !original?.thumbnail);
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
