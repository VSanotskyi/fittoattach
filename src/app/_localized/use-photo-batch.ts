import { defaultResize, type Resize } from "../../lib/image-processing/resize";
import {
  original as initialCrop,
  type History,
  type Size,
} from "../../lib/image-processing/crop";
import { useEffect, useRef, useState } from "react";
import {
  imageFormats,
  prepareImage,
  type ImageError,
  type OutputMime,
} from "../../lib/image-processing";
import type { PreviewPhoto } from "./photo-preview";

type State =
  | { status: "idle" | "queued" }
  | { status: "processing" }
  | { status: "confirmTransparency" | "confirmAnimation" }
  | { status: "unchanged" }
  | { status: "ready"; result: PreviewPhoto; blob: Blob }
  | { status: "error"; code: Exclude<ImageError, "cancelled"> };

function makeThumbnail(bitmap: ImageBitmap, maxEdge = 320) {
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  try {
    if (!context) return undefined;
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return maxEdge > 320
      ? canvas.toDataURL("image/webp", 0.9)
      : canvas.toDataURL();
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

type Consent = "firstFrame" | "flattenTransparency";
export type EditorSource = Size & { url: string; history: History };
type Entry = {
  editor?: EditorSource;
  id: number;
  file: File;
  pdfPage: boolean;
  state: State;
  original?: PreviewPhoto;
  thumbnail?: string;
  consents: Partial<Record<Consent, boolean>>;
};

export function usePhotoBatch(forceEncode = false, resizing = false) {
  const resize = useRef<Resize | null | undefined>(
    resizing ? defaultResize : undefined,
  );
  const [entries, setEntries] = useState<Entry[]>([]);
  const current = useRef<Entry[]>([]);
  const active = useRef<AbortController | undefined>(undefined);
  const nextId = useRef(0);
  const pending = useRef(Promise.resolve());

  function publish() {
    setEntries(current.current.map((entry) => ({ ...entry })));
  }

  function releaseResult(entry: Entry) {
    if (entry.state.status === "ready")
      URL.revokeObjectURL(entry.state.result.url);
  }

  useEffect(
    () => () => {
      active.current?.abort();
      for (const entry of current.current) {
        releaseResult(entry);
        if (entry.original) URL.revokeObjectURL(entry.original.url);
      }
    },
    [],
  );

  function enqueue(
    jobs: Entry[],
    target: OutputMime,
    maxOutputBytes: number,
    controller: AbortController,
  ) {
    const request = resize.current;
    if (request === null) return;
    pending.current = pending.current.then(async () => {
      for (const entry of jobs) {
        if (controller.signal.aborted) return;
        if (!current.current.includes(entry)) continue;
        entry.state = { status: "processing" };
        publish();

        const result = await prepareImage(entry.file, {
          ...entry.consents,
          forceEncode,
          resize: request,
          crop: entry.editor?.history.steps[entry.editor.history.index],
          output: target,
          maxOutputBytes,
          signal: controller.signal,
          onInspected: (info) => {
            if (entry.original)
              entry.original = {
                ...entry.original,
                format: imageFormats[info.mime],
              };
          },
          onDecoded: entry.editor
            ? undefined
            : (bitmap, info) => {
                try {
                  const original = entry.original;
                  const thumbnailEdge = original ? 320 : 96;
                  const thumbnail = makeThumbnail(bitmap, thumbnailEdge);
                  entry.thumbnail = thumbnail;
                  // Reuse a full-size thumbnail instead of encoding the same pixels again.
                  const preview =
                    thumbnail &&
                    Math.max(bitmap.width, bitmap.height) <= thumbnailEdge
                      ? thumbnail
                      : (makeThumbnail(bitmap, 1024) ?? thumbnail);
                  if (preview)
                    entry.editor = {
                      width: bitmap.width,
                      height: bitmap.height,
                      url: preview,
                      history: { steps: [initialCrop(bitmap)], index: 0 },
                    };
                  if (original) {
                    const needsFallback =
                      info.animated ||
                      info.mime === "image/heic" ||
                      info.mime === "image/heif";
                    entry.original = {
                      ...original,
                      dimensions: request
                        ? info.mime === "image/jpeg"
                          ? {
                              width: info.swapsAxes ? info.height : info.width,
                              height: info.swapsAxes ? info.width : info.height,
                            }
                          : { width: bitmap.width, height: bitmap.height }
                        : undefined,
                      thumbnail,
                      previewUrl: needsFallback ? preview : undefined,
                    };
                  }
                } catch {
                  // Thumbnail generation is optional.
                }
              },
        });
        if (
          (forceEncode || (request && !entry.original)) &&
          result.status === "ready" &&
          !controller.signal.aborted
        ) {
          try {
            const bitmap = await createImageBitmap(result.blob);
            try {
              entry.thumbnail = makeThumbnail(bitmap, 96) ?? entry.thumbnail;
            } finally {
              bitmap.close();
            }
          } catch {
            /* Keep the source thumbnail if decoding the small preview fails. */
          }
        }
        if (controller.signal.aborted) return;

        if (!current.current.includes(entry)) continue;
        if (result.status === "ready" && result.unchanged && !entry.pdfPage) {
          entry.state = { status: "unchanged" };
        } else if (result.status === "ready") {
          const url = URL.createObjectURL(result.blob);
          entry.state = {
            status: "ready",
            blob: result.blob,
            result: {
              url,
              size: result.blob.size,
              dimensions: result.dimensions,
              thumbnail: entry.original ? url : undefined,
              format: imageFormats[target],
            },
          };
        } else if (result.status !== "error") {
          entry.state = { status: result.status };
        } else if (result.code !== "cancelled") {
          entry.state = { status: "error", code: result.code };
        }
        publish();
      }
    });
  }

  function reprocess(target: OutputMime, limit: number | undefined) {
    if (resize.current === null) limit = undefined;
    active.current?.abort();
    const controller = new AbortController();
    active.current = controller;
    const jobs = current.current.map((entry): Entry => {
      releaseResult(entry);
      return {
        ...entry,
        state: { status: limit === undefined ? "idle" : "queued" },
      };
    });
    current.current = jobs;
    publish();
    if (limit !== undefined && jobs.length)
      enqueue(jobs, target, limit, controller);
  }

  function changeResize(
    request: Resize | null,
    target: OutputMime,
    limit: number | undefined,
  ) {
    resize.current = request;
    reprocess(target, limit);
  }

  function replace(
    files: File[],
    target: OutputMime,
    limit: number | undefined,
    pdfPage = false,
  ) {
    active.current?.abort();
    for (const entry of current.current) {
      releaseResult(entry);
      if (entry.original) URL.revokeObjectURL(entry.original.url);
    }
    current.current = files.map((file) => ({
      id: nextId.current++,
      file,
      pdfPage,
      state: { status: "idle" },
      consents: {},
      original:
        files.length === 1
          ? { url: URL.createObjectURL(file), size: file.size }
          : undefined,
    }));
    reprocess(target, limit);
  }

  function confirm(id: number, target: OutputMime, limit: number | undefined) {
    const controller = active.current;
    const entry = current.current.find((item) => item.id === id);
    if (
      !controller ||
      controller.signal.aborted ||
      limit === undefined ||
      !entry
    )
      return;
    if (entry.state.status === "confirmAnimation")
      entry.consents.firstFrame = true;
    else if (entry.state.status === "confirmTransparency")
      entry.consents.flattenTransparency = true;
    else return;

    entry.state = { status: "queued" };
    publish();
    enqueue([entry], target, limit, controller);
  }

  function edit(
    id: number,
    history: History,
    target: OutputMime,
    limit: number | undefined,
  ) {
    const controller = active.current;
    const index = current.current.findIndex((item) => item.id === id);
    const previous = current.current[index];
    if (
      resize.current === null ||
      !previous?.editor ||
      !controller ||
      controller.signal.aborted ||
      limit === undefined ||
      history === previous.editor.history
    )
      return;
    releaseResult(previous);
    // Replace just this job. An older in-flight result can no longer publish a download.
    const entry: Entry = {
      ...previous,
      editor: { ...previous.editor, history },
      state: { status: "queued" },
    };
    current.current[index] = entry;
    publish();
    enqueue([entry], target, limit, controller);
  }
  function append(files: File[], limit: number) {
    for (const file of files)
      current.current.push({
        id: nextId.current++,
        file,
        pdfPage: false,
        state: { status: "idle" },
        consents: {},
      });
    reprocess("image/jpeg", limit);
  }
  function remove(id: number, limit: number) {
    const entry = current.current.find((item) => item.id === id);
    if (!entry) return;
    releaseResult(entry);
    if (entry.original) URL.revokeObjectURL(entry.original.url);
    current.current = current.current.filter((item) => item !== entry);
    reprocess("image/jpeg", limit);
  }
  function move(from: number, to: number) {
    const items = current.current;
    if (from === to || !items[from] || !items[to]) return;
    const [item] = items.splice(from, 1);
    items.splice(to, 0, item);
    publish();
  }
  return {
    entries,
    changeResize,
    reprocess,
    replace,
    confirm,
    edit,
    append,
    remove,
    move,
  };
}
