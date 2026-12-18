"use client";

import dynamic from "next/dynamic";
import type { resizeCopy } from "./resize-copy";
import { FilePickerButton } from "./file-picker-button";
import { ToolHeading, ToolMain } from "./tool-main";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Fullscreen, Image as ImageIcon } from "lucide-react";
import { HasLocalFiles } from "./workspace-link";
import { localePath } from "./locales";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import {
  MAX_OUTPUT_BYTES,
  outputExtensions,
  type OutputMime,
  imageFormats,
} from "../../lib/image-processing";
import type { Dictionary } from "./dictionaries";
import type { Locale } from "./locales";
import { formatSize } from "./format-size";
import { PhotoPreview } from "./photo-preview";

import { PdfPreview } from "./pdf-preview";
import { SavePages } from "./save-pages";
import { CropControls } from "./crop-editor";
import { usePhotoBatch } from "./use-photo-batch";

// Keep each route's initial controls in its static HTML without shipping both
// editors on every compression and conversion page.
const PdfImport = dynamic(() =>
  import("./pdf-import").then((m) => m.PdfImport),
);
const ResizeControls = dynamic(() =>
  import("./resize-controls").then((m) => m.ResizeControls),
);

const maxPhotos = 20;
const strictLimitBytes = 1_900_000;
const limitPresets = [
  MAX_OUTPUT_BYTES,
  strictLimitBytes,
  100_000,
  200_000,
  500_000,
  1_000_000,
  5_000_000,
];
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

function BatchFilename({ name }: { name: string }) {
  const characters = Array.from(name);
  const start = characters.slice(0, -10).join("");
  const end = characters.slice(-10).join("");

  return (
    <bdi
      title={name}
      className="inline-flex max-w-[min(100%,32ch)] align-top font-medium"
    >
      <span className="min-w-0 truncate">{start}</span>
      <span className="shrink-0 whitespace-nowrap">{end}</span>
    </bdi>
  );
}

type ToolProps = {
  resizing?: (typeof resizeCopy)[Locale];
  initialLimit?: number;
  text: Dictionary["photo"];
  locale: Locale;
};

export function PhotoTool({
  title,
  description,
  suggestion,
  children,
  header,
  help,
  pdf,
  ...props
}: ToolProps & {
  title: string;
  description: string;
  suggestion?: ReactNode;
  children: ReactNode;
  header: ReactNode;
  help: ReactNode;
  pdf: boolean;
}) {
  const batch = usePhotoBatch(false, !!props.resizing);
  const [pending, setPending] = useState(false);
  const hasFiles = pending || batch.entries.length > 0;
  const { locale } = props;
  useEffect(() => {
    if (!pdf && window.location.hash === "#pdf")
      window.location.replace(localePath(locale, "pdf"));
  }, [locale, pdf]);
  return (
    <>
      <HasLocalFiles value={hasFiles}>{header}</HasLocalFiles>
      <ToolMain>
        <ToolHeading
          title={props.resizing && hasFiles ? props.resizing.menu : title}
          description={description}
          active={hasFiles}
        >
          {suggestion}
        </ToolHeading>
        <PhotoCard
          {...props}
          batch={batch}
          pdf={pdf}
          pending={pending}
          setPending={setPending}
        />
        {hasFiles ? help : children}
      </ToolMain>
    </>
  );
}

function PhotoCard({
  resizing,
  text,
  locale,
  initialLimit = MAX_OUTPUT_BYTES,
  batch,
  pdf,
  pending,
  setPending,
}: ToolProps & {
  batch: ReturnType<typeof usePhotoBatch>;
  pdf: boolean;
  pending: boolean;
  setPending: (pending: boolean) => void;
}) {
  const [revision, setRevision] = useState(0);
  const { entries } = batch;
  const errors = resizing
    ? { ...text.errors, limitUnreachable: resizing.conflict }
    : text.errors;
  function cropControls(entry: (typeof entries)[number]) {
    if (!entry.editor || limitBytes === undefined) return null;
    return (
      <CropControls
        key={entry.id}
        source={entry.editor}
        locale={locale}
        name={entry.file.name}
        onApply={(history) => batch.edit(entry.id, history, output, limitBytes)}
      />
    );
  }
  const single = entries.length === 1 ? entries[0] : undefined;
  const state = single?.state;
  const original = single?.original;
  const [output, setOutput] = useState<OutputMime>("image/jpeg");
  const format = imageFormats[output];
  const archive = entries.flatMap(({ pdfPage, state, file }) =>
    pdfPage && state.status === "ready"
      ? [
          {
            name: file.name.replace(/\.png$/, "." + outputExtensions[output]),
            blob: state.blob,
          },
        ]
      : [],
  );
  const formatId = useId();
  const limitId = useId();
  const limitTrigger = useRef<HTMLButtonElement>(null);
  const [sizeLimit, setSizeLimit] = useState<SizeLimit>({
    preset: String(initialLimit),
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
  const input = useRef<HTMLInputElement>(null);
  const picker = useRef<HTMLButtonElement>(null);

  function changeLimit(next: SizeLimit) {
    setSizeLimit(next);
    const nextBytes = getLimitBytes(next);
    if (nextBytes !== limitBytes) batch.reprocess(output, nextBytes);
  }

  function select(files: File[]) {
    const target = files.length <= 1 ? "image/jpeg" : output;
    setOutput(target);
    batch.replace(files, target, limitBytes);
  }

  const confirmation = {
    confirmTransparency: [text.transparency, text.confirm],
    confirmAnimation: [text.animation, text.confirmAnimation],
  };
  const prompt =
    state?.status === "confirmTransparency" ||
    state?.status === "confirmAnimation"
      ? confirmation[state.status]
      : undefined;

  return (
    <Card className="mt-8 block min-w-0 p-4 sm:p-6">
      {pdf ? (
        <PdfImport
          key={revision}
          locale={locale}
          text={text}
          replacing={entries.length > 0}
          pending={pending}
          onStart={() => setPending(true)}
          close={() => {
            setPending(false);
            setRevision((value) => value + 1);
          }}
          onImport={(files, target) => {
            setOutput(target);
            batch.replace(files, target, limitBytes, true);
          }}
        />
      ) : (
        <>
          <Input
            ref={input}
            type="file"
            multiple
            accept=".jpg,.jpeg,.png,.webp,.avif,.gif,.bmp,.heic,.heif,image/jpeg,image/png,image/webp,image/avif,image/gif,image/bmp,image/heic,image/heif"
            hidden
            onChange={(event) => {
              const files = Array.from(event.currentTarget.files ?? []).slice(
                0,
                maxPhotos,
              );
              event.currentTarget.value = "";
              if (files.length) select(files);
            }}
          />
          <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
            <FilePickerButton
              id="photos"
              ref={picker}
              hasFiles={Boolean(entries.length)}
              aria-describedby="photo-file-status photo-batch-limit photo-formats"
              onClick={() => input.current?.click()}
            >
              {text.choose}
            </FilePickerButton>
            <span
              id="photo-file-status"
              aria-live="polite"
              className="min-w-0 text-sm wrap-anywhere text-muted-foreground"
            >
              {single ? (
                <bdi>{single.file.name}</bdi>
              ) : entries.length === 0 ? (
                text.noFile
              ) : null}
            </span>
          </div>
          <p
            hidden={resizing && entries.length > 0}
            id="photo-batch-limit"
            className="mt-2 text-sm text-muted-foreground"
          >
            {text.batchLimit}
          </p>
          <p
            hidden={resizing && entries.length > 0}
            id="photo-formats"
            className="mt-2 text-sm text-muted-foreground"
          >
            {text.supportedFormats}
          </p>
        </>
      )}
      {(!pdf || (entries.length > 0 && !pending)) && (
        <>
          {resizing && (
            <ResizeControls
              locale={locale}
              copy={resizing}
              onChange={(request) =>
                batch.changeResize(request, output, limitBytes)
              }
            />
          )}
          <FieldGroup className="mt-3 flex-row flex-wrap items-end gap-3">
            <Field className="w-auto gap-1">
              <FieldLabel htmlFor={limitId}>{text.sizeLimit}</FieldLabel>
              <Select
                value={sizeLimit.preset}
                onValueChange={(preset) =>
                  changeLimit({ ...sizeLimit, preset })
                }
              >
                <SelectTrigger ref={limitTrigger} id={limitId}>
                  <SelectValue>
                    {sizeLimit.preset === "custom"
                      ? text.customLimit
                      : limitLabel}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent position="popper" align="start">
                  <SelectGroup>
                    {limitPresets.map((bytes) => (
                      <SelectItem key={bytes} value={String(bytes)}>
                        {formatLimit(
                          bytes,
                          bytes < bytesPerUnit.mb ? "kb" : "mb",
                        )}
                      </SelectItem>
                    ))}
                    <SelectItem value="custom">{text.customLimit}</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
            {!resizing && sizeLimit.preset === String(MAX_OUTPUT_BYTES) && (
              <Button
                type="button"
                size="touch"
                variant="outline"
                className="max-w-full"
                onClick={() => {
                  changeLimit({
                    ...sizeLimit,
                    preset: String(strictLimitBytes),
                  });
                  limitTrigger.current?.focus();
                }}
              >
                {text.strictLimit}
              </Button>
            )}
            {sizeLimit.preset === "custom" && (
              <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-end gap-1">
                <Field className="min-w-0 gap-1" data-invalid={invalidLimit}>
                  <FieldLabel htmlFor={`${limitId}-value`}>
                    {text.customValue}
                  </FieldLabel>
                  <Input
                    id={`${limitId}-value`}
                    type="text"
                    inputMode={sizeLimit.unit === "mb" ? "decimal" : "numeric"}
                    aria-invalid={invalidLimit}
                    aria-describedby={
                      invalidLimit ? `${limitId}-error` : undefined
                    }
                    value={sizeLimit.value}
                    onChange={(event) =>
                      changeLimit({
                        ...sizeLimit,
                        value: event.currentTarget.value,
                      })
                    }
                  />
                </Field>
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
                    <SelectGroup>
                      <SelectItem value="kb">{unitLabels.kb}</SelectItem>
                      <SelectItem value="mb">{unitLabels.mb}</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            )}
          </FieldGroup>
          {invalidLimit && (
            <p
              id={`${limitId}-error`}
              role="status"
              className="mt-2 text-sm text-destructive"
            >
              {text.invalidLimit}
            </p>
          )}
          {original && state && (
            <PhotoPreview
              fullscreen={pdf || !!resizing}
              key={original.url}
              original={original}
              state={
                state.status === "ready" ||
                state.status === "unchanged" ||
                state.status === "processing" ||
                state.status === "error"
                  ? state
                  : {
                      status:
                        state.status === "queued" ? "processing" : "waiting",
                    }
              }
              outputFormat={format}
              limitLabel={limitLabel}
              text={text}
              locale={locale}
            />
          )}
          {single && cropControls(single)}
          {entries.length > 0 && (
            <div className="mt-3 flex flex-wrap items-end gap-3">
              <Field className="w-auto gap-1">
                <FieldLabel id={`${formatId}-label`} htmlFor={formatId}>
                  {text.outputFormat}
                </FieldLabel>
                <Select
                  value={output}
                  onValueChange={(value) => {
                    const target = value as OutputMime;
                    setOutput(target);
                    batch.reprocess(target, limitBytes);
                  }}
                >
                  <SelectTrigger
                    id={formatId}
                    aria-labelledby={`${formatId}-label`}
                    className="w-full"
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
                    <SelectGroup>
                      {Object.keys(outputExtensions).map((mime) => (
                        <SelectItem key={mime} value={mime}>
                          {imageFormats[mime as OutputMime]}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
              {archive.length > 1 && archive.length === entries.length && (
                <SavePages
                  key={entries
                    .map(({ state }) =>
                      state.status === "ready" ? state.result.url : "",
                    )
                    .join()}
                  files={archive}
                  locale={locale}
                />
              )}
              {state?.status === "ready" && (
                <Button asChild size="touch" className="w-full sm:w-auto">
                  <a
                    href={state.result.url}
                    download={`${single?.pdfPage ? single.file.name.slice(0, -4) : "fit-to-attach"}.${outputExtensions[output]}`}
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
          {state?.status === "error" && (
            <Alert variant="destructive" className="mt-4">
              {errors[state.code]
                .replace("{format}", format)
                .replace("{limit}", limitLabel)}
            </Alert>
          )}
          {prompt && single && (
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                type="button"
                size="touch"
                onClick={() => batch.confirm(single.id, output, limitBytes)}
              >
                {prompt[1]}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="touch"
                onClick={() => {
                  select([]);
                  picker.current?.focus();
                }}
              >
                {text.cancel}
              </Button>
            </div>
          )}
          {entries.length > 1 && (
            <ul className="mt-4 divide-y divide-border border-y border-border">
              {entries.map((entry) => {
                const status = entry.state;
                const result =
                  status.status === "ready" ? status.result : undefined;
                const thumbnail = entry.thumbnail ? (
                  // eslint-disable-next-line @next/next/no-img-element -- Bounded local thumbnail
                  <img
                    src={entry.thumbnail}
                    alt=""
                    decoding="async"
                    className="size-full object-contain"
                  />
                ) : (
                  <ImageIcon
                    aria-hidden="true"
                    className="size-5 text-muted-foreground"
                  />
                );
                const filename =
                  entry.file.name.replace(/\.[^.]+$/, "") || "fit-to-attach";
                const download = filename + "." + outputExtensions[output];
                const originalSize =
                  status.status === "unchanged" ? entry.file.size : undefined;
                const size = result?.size ?? originalSize;
                const consent =
                  status.status === "confirmAnimation" ||
                  status.status === "confirmTransparency"
                    ? confirmation[status.status]
                    : undefined;

                return (
                  <li
                    key={entry.id}
                    className="grid grid-cols-[3rem_minmax(0,1fr)] items-start gap-x-3 gap-y-2 py-2 sm:grid-cols-[3rem_minmax(0,1fr)_auto] sm:items-center"
                  >
                    {(entry.pdfPage || resizing) && result ? (
                      <PdfPreview
                        source={{ url: result.url }}
                        label={download}
                        text={text}
                        locale={locale}
                      >
                        <Button
                          variant="preview"
                          className="relative size-12 overflow-hidden"
                          size="icon-touch"
                          aria-label={text.openPreview.replace(
                            "{photo}",
                            download,
                          )}
                        >
                          {thumbnail}
                          <span className="absolute right-0 bottom-0 rounded-sm bg-background p-0.5">
                            <Fullscreen aria-hidden />
                          </span>
                        </Button>
                      </PdfPreview>
                    ) : (
                      <div className="grid size-12 grid-cols-1 grid-rows-1 place-items-center overflow-hidden rounded-md bg-muted">
                        {thumbnail}
                      </div>
                    )}
                    <div className="min-w-0 text-sm wrap-anywhere">
                      <BatchFilename
                        name={entry.pdfPage ? download : entry.file.name}
                      />
                      <p
                        role="status"
                        tabIndex={-1}
                        className={
                          status.status === "error"
                            ? "text-destructive"
                            : "text-muted-foreground"
                        }
                      >
                        {status.status === "queued" && text.batchQueued}
                        {status.status === "processing" && text.processing}
                        {status.status === "unchanged" && text.batchOriginal}
                        {result && text.readyOutput.replace("{format}", format)}
                        {size !== undefined && ` · ${formatSize(size, locale)}`}
                        {result?.dimensions && (
                          <span className="block">
                            {result.dimensions.width} ×{" "}
                            {result.dimensions.height} px
                          </span>
                        )}
                        {consent?.[0]}
                        {status.status === "error" &&
                          errors[status.code]
                            .replace("{format}", format)
                            .replace("{limit}", limitLabel)}
                      </p>
                    </div>
                    {result && (
                      <Button
                        asChild
                        size="touch"
                        className="col-start-2 justify-self-start sm:col-start-3"
                      >
                        <a
                          href={result.url}
                          aria-label={text.batchSaveFile.replace(
                            "{file}",
                            entry.file.name,
                          )}
                          download={download}
                        >
                          {text.batchSave}
                        </a>
                      </Button>
                    )}
                    {consent && (
                      <Button
                        type="button"
                        size="touch"
                        className="col-start-2 justify-self-start sm:col-start-3"
                        onClick={(event) => {
                          // Keep keyboard navigation in this row as its action changes.
                          event.currentTarget
                            .closest("li")
                            ?.querySelector<HTMLElement>('[role="status"]')
                            ?.focus();
                          batch.confirm(entry.id, output, limitBytes);
                        }}
                      >
                        {consent[1]}
                      </Button>
                    )}
                    {entry.editor && (
                      <div className="col-start-2 sm:col-span-2">
                        {cropControls(entry)}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </Card>
  );
}
