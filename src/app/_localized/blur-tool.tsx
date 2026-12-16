"use client";
import { FilePickerButton } from "./file-picker-button";
import { ToolMain } from "./tool-main";
import {
  useState,
  useRef,
  useEffect,
  type ReactNode,
  type PointerEvent,
  type KeyboardEvent,
} from "react";
import {
  Download,
  ImagePlus,
  Undo2,
  Redo2,
  RotateCcw,
  Blend,
  Square,
  ShieldAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Card,
  CardHeader,
  CardContent,
  CardFooter,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { decodePhoto } from "@/lib/image-processing/still-photo";
import {
  activeEdits,
  renderEdits,
  selection,
  keyboardArea,
  exportEdits,
  type Area,
  type Edit,
  type Point,
} from "@/lib/image-processing/blur";
import { HasLocalFiles } from "./workspace-link";
import type { Dictionary } from "./dictionaries";
import { blurCopy } from "./blur-copy";
import { backgroundCopy } from "./background-copy";
import { cropLabels } from "./crop-labels";
import type { Locale } from "./locales";

function point(e: PointerEvent<HTMLCanvasElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  const clamp = (v: number) => Math.max(0, Math.min(1, v));
  return {
    x: clamp((e.clientX - rect.left) / rect.width),
    y: clamp((e.clientY - rect.top) / rect.height),
  };
}

export function BlurTool({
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
  const t = blurCopy[locale],
    labels = cropLabels[locale];
  const picker = useRef<HTMLInputElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [photo, setPhoto] = useState<ImageBitmap>();
  const [history, setHistory] = useState<(Edit | null)[]>([]);
  const [index, setIndex] = useState(0);
  const [mode, setMode] = useState<Edit["mode"]>("blur");
  const [draft, setDraft] = useState<Area>();
  const drag = useRef<{ id: number; start: Point } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [url, setUrl] = useState("");
  const job = useRef<AbortController | null>(null);
  // Keep a completed touch drag from swallowing the next toolbar tap.
  useEffect(() => {
    const surface = canvas.current!;
    function start(event: TouchEvent) {
      if (event.cancelable) event.preventDefault();
    }
    surface.addEventListener("touchstart", start, { passive: false });
    return () => surface.removeEventListener("touchstart", start);
  }, []);
  useEffect(() => () => job.current?.abort(), []);
  useEffect(() => () => photo?.close(), [photo]);
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );

  function cancel() {
    job.current?.abort();
    setBusy(false);
  }
  function clearDraft() {
    drag.current = null;
    setDraft(undefined);
  }
  async function processPhoto(file?: File) {
    const controller = new AbortController();
    job.current = controller;
    const { signal } = controller;
    setBusy(true);
    setError("");
    clearDraft();
    try {
      if (file) {
        const next = await decodePhoto(file);
        if (typeof next === "string") {
          if (signal.aborted) return;
          const issue = next;
          setError(
            issue === "pixels"
              ? backgroundCopy[locale].pixels
              : text.errors[issue],
          );
          return;
        }
        if (signal.aborted) {
          next.close();
          return;
        }
        const surface = canvas.current!;
        surface.width = next.width;
        surface.height = next.height;
        setUrl("");
        setHistory([]);
        setIndex(0);
        setPhoto(next);
        renderEdits(surface, next, []);
      } else {
        const blob = await exportEdits(canvas.current!, signal);
        if (!signal.aborted) setUrl(URL.createObjectURL(blob));
      }
    } catch {
      if (!signal.aborted) setError(t.failed);
    } finally {
      if (!signal.aborted) setBusy(false);
    }
  }
  function show(next: (Edit | null)[], position: number) {
    if (!photo || busy || position < 0 || position > next.length) return;
    clearDraft();
    setUrl("");
    setError("");
    try {
      renderEdits(canvas.current!, photo, activeEdits(next, position));
      setHistory(next);
      setIndex(position);
    } catch {
      setError(t.failed);
      setPhoto(undefined);
      setIndex(0);
      setHistory([]);
    }
  }
  function add(edits: Edit | null) {
    show([...history.slice(0, index), edits], index + 1);
  }
  function commit(area: Area) {
    clearDraft();
    if (
      area.width * canvas.current!.width >= 1 &&
      area.height * canvas.current!.height >= 1
    )
      add({ ...area, mode });
  }
  function key(e: KeyboardEvent<HTMLCanvasElement>) {
    if (busy) return;
    if (e.key === "Escape") {
      clearDraft();
      return;
    }
    if (drag.current) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      show(history, index + (e.shiftKey ? 1 : -1));
      return;
    }
    if (e.key === "Enter" && draft) {
      e.preventDefault();
      commit(draft);
      return;
    }
    if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key))
      return;
    e.preventDefault();
    const dx =
      e.key === "ArrowRight" ? 0.02 : e.key === "ArrowLeft" ? -0.02 : 0;
    const dy = e.key === "ArrowDown" ? 0.02 : e.key === "ArrowUp" ? -0.02 : 0;
    setDraft(
      keyboardArea(
        draft ?? { x: 0.3, y: 0.3, width: 0.4, height: 0.4 },
        dx,
        dy,
        e.shiftKey,
      ),
    );
  }
  return (
    <>
      <HasLocalFiles value={!!photo}>{header}</HasLocalFiles>
      <ToolMain>
        <div className="border-l-4 border-primary pl-5 sm:pl-8">
          <h1 className="max-w-2xl text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl">
            {t.title}
          </h1>
          {!photo && (
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-foreground/80">
              {t.description}
            </p>
          )}
        </div>
        <Card className="mt-8">
          <CardHeader>
            <Input
              type="file"
              hidden
              ref={picker}
              disabled={busy}
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) void processPhoto(file);
              }}
            />
            {photo ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <ToggleGroup
                    type="single"
                    disabled={busy}
                    value={mode}
                    size="touch"
                    variant="outline"
                    aria-label={t.menu}
                    onValueChange={(v) => {
                      if (v === "blur" || v === "cover") setMode(v);
                    }}
                  >
                    <ToggleGroupItem value="blur">
                      <Blend />
                      {t.blur}
                    </ToggleGroupItem>
                    <ToggleGroupItem value="cover">
                      <Square />
                      {t.cover}
                    </ToggleGroupItem>
                  </ToggleGroup>
                  <div className="flex gap-1">
                    <Button
                      variant="outline"
                      size="icon-touch"
                      disabled={busy || index === 0}
                      aria-label={labels.undo}
                      title={labels.undo}
                      onClick={() => show(history, index - 1)}
                    >
                      <Undo2 />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon-touch"
                      disabled={busy || index === history.length}
                      aria-label={labels.redo}
                      title={labels.redo}
                      onClick={() => show(history, index + 1)}
                    >
                      <Redo2 />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-touch"
                      disabled={busy || !history[index - 1]}
                      aria-label={labels.reset}
                      title={labels.reset}
                      onClick={() => add(null)}
                    >
                      <RotateCcw />
                    </Button>
                  </div>
                </div>
                <CardDescription id="draw-hint">
                  {t.draw}{" "}
                  <span className="sr-only sm:not-sr-only">{t.keys}</span>
                </CardDescription>
              </>
            ) : (
              <CardDescription>
                JPG · PNG · WebP · 16 MP · 32 MiB
              </CardDescription>
            )}
          </CardHeader>
          <CardContent hidden={!photo}>
            <div className="relative mx-auto w-fit max-w-full">
              <canvas
                ref={canvas}
                className="transparency-grid block max-h-[55svh] max-w-full touch-none cursor-crosshair focus-visible:ring-2 focus-visible:ring-ring"
                tabIndex={0}
                aria-label={t.title}
                aria-describedby="draw-hint"
                onKeyDown={key}
                onPointerDown={(e) => {
                  if (busy || !e.isPrimary || e.button !== 0) return;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  drag.current = { id: e.pointerId, start: point(e) };
                  setDraft(undefined);
                }}
                onPointerMove={(e) => {
                  if (drag.current?.id === e.pointerId)
                    setDraft(selection(drag.current.start, point(e)));
                }}
                onPointerUp={(e) => {
                  if (drag.current?.id === e.pointerId)
                    commit(selection(drag.current.start, point(e)));
                }}
                onLostPointerCapture={(e) => {
                  if (drag.current?.id === e.pointerId) clearDraft();
                }}
                onPointerCancel={(e) => {
                  if (drag.current?.id === e.pointerId) clearDraft();
                }}
              />
              {draft && (
                <div
                  aria-hidden
                  className="pointer-events-none absolute border-2 border-white bg-primary/20 outline outline-black"
                  style={{
                    left: draft.x * 100 + "%",
                    top: draft.y * 100 + "%",
                    width: draft.width * 100 + "%",
                    height: draft.height * 100 + "%",
                  }}
                />
              )}
            </div>
          </CardContent>
          <CardContent>
            <Alert role="note">
              <ShieldAlert />
              <AlertDescription>{t.warning}</AlertDescription>
            </Alert>
          </CardContent>
          {error && (
            <CardContent role="alert" className="text-destructive">
              {error}
            </CardContent>
          )}
          <CardFooter className="flex flex-wrap gap-2">
            {busy ? (
              <>
                <span role="status">{text.processing}</span>
                <Button variant="outline" size="touch" onClick={cancel}>
                  {text.cancel}
                </Button>
              </>
            ) : (
              <>
                {photo &&
                  (draft ? (
                    <>
                      <Button size="touch" onClick={() => commit(draft)}>
                        {labels.apply}
                      </Button>
                      <Button
                        size="touch"
                        variant="outline"
                        onClick={clearDraft}
                      >
                        {text.cancel}
                      </Button>
                    </>
                  ) : url ? (
                    <Button asChild size="touch">
                      <a href={url} download="photo.png">
                        <Download />
                        {text.save.replace("{format}", "PNG")}
                      </a>
                    </Button>
                  ) : (
                    <Button
                      size="touch"
                      disabled={!history[index - 1]}
                      onClick={() => void processPhoto()}
                    >
                      <Download />
                      {t.prepare}
                    </Button>
                  ))}
                <FilePickerButton
                  hasFiles={Boolean(photo)}
                  onClick={() => picker.current?.click()}
                >
                  <ImagePlus data-icon="inline-start" />
                  {text.choose}
                </FilePickerButton>
              </>
            )}
          </CardFooter>
        </Card>
        {photo ? help : children}
      </ToolMain>
    </>
  );
}
