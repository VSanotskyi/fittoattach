"use client";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Slider } from "@/components/ui/slider";
import { useRef, useState, type PointerEvent } from "react";
import {
  SquarePen,
  SlidersHorizontal,
  Eye,
  FlipHorizontal2,
  FlipVertical2,
  Undo2,
  Redo2,
  RotateCw,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  fit,
  flip,
  resizeCorner,
  type Corner,
  oriented,
  original,
  record,
  rotate,
  sameCrop,
  scaleFrame,
  type Crop,
  type History,
} from "@/lib/image-processing/crop";
import { EditorPreview } from "./editor-preview";
import { channels, neutral } from "@/lib/image-processing/adjustments";
import { cropLabels } from "./crop-labels";
import type { Locale } from "./locales";
import type { EditorSource } from "./use-photo-batch";

type Props = {
  source: EditorSource;
  locale: Locale;
  name: string;
  onApply: (history: History) => void;
};
function HistoryButtons({
  history,
  move,
  locale,
}: {
  history: History;
  move: (delta: number) => void;
  locale: Locale;
}) {
  const t = cropLabels[locale];
  return (
    <>
      <Button
        type="button"
        size="icon-touch"
        variant="outline"
        disabled={!history.index}
        aria-label={t.undo}
        title={t.undo}
        onClick={() => move(-1)}
      >
        <Undo2 data-icon="inline-start" aria-hidden />
      </Button>
      <Button
        type="button"
        size="icon-touch"
        variant="outline"
        disabled={history.index === history.steps.length - 1}
        aria-label={t.redo}
        title={t.redo}
        onClick={() => move(1)}
      >
        <Redo2 data-icon="inline-start" aria-hidden />
      </Button>
    </>
  );
}

export function CropControls(props: Props) {
  const [open, setOpen] = useState(false);
  const {
    locale,
    source: { history },
    name,
    onApply,
  } = props;
  const t = cropLabels[locale];
  return (
    <div
      className="mt-2 flex flex-wrap items-center gap-2"
      role="group"
      aria-label={name}
    >
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" type="button" size="touch">
            <SquarePen data-icon="inline-start" aria-hidden />
            {t.edit}
          </Button>
        </DialogTrigger>
        {history.steps.length > 1 && (
          <HistoryButtons
            history={history}
            locale={locale}
            move={(delta) =>
              onApply({ ...history, index: history.index + delta })
            }
          />
        )}
        {open && <Editor {...props} close={() => setOpen(false)} />}
      </Dialog>
    </div>
  );
}

const corners = {
  nw: "top-0 left-0 cursor-nwse-resize before:top-0 before:left-0 before:border-t-4 before:border-l-4",
  ne: "top-0 right-0 cursor-nesw-resize before:top-0 before:right-0 before:border-t-4 before:border-r-4",
  sw: "bottom-0 left-0 cursor-nesw-resize before:bottom-0 before:left-0 before:border-b-4 before:border-l-4",
  se: "bottom-0 right-0 cursor-nwse-resize before:bottom-0 before:right-0 before:border-b-4 before:border-r-4",
} satisfies Record<Corner, string>;

type Point = { x: number; y: number };
function distance(a: Point, b: Point) {
  return Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
}
function Editor({
  source,
  locale,
  name,
  onApply,
  close,
}: Props & { close: () => void }) {
  const t = cropLabels[locale];
  const [history, setHistory] = useState(source.history);
  const [draft, setDraft] = useState<Crop>();
  const [adjusting, setAdjusting] = useState(false);
  const [comparing, setComparing] = useState(false);
  const current = history.steps[history.index];
  const crop = draft ?? current;
  const bounds = oriented(source, crop.turns);
  const preview = comparing ? original(source) : crop;
  const showFrame = !adjusting && !comparing;
  const view = comparing ? source : adjusting ? crop : bounds;
  const [editing, setEditing] = useState<{
    axis: "width" | "height";
    value: string;
  }>();
  const zoom = Math.min(bounds.width / crop.width, bounds.height / crop.height);
  const pointers = useRef(new Map<number, Point>());
  const gesture = useRef<{
    start: Point;
    frame: Crop;
    latest: Crop;
    corner?: Corner;
    distance?: number;
  } | null>(null);
  function commit(frame: Crop) {
    setHistory((old) => record(old, frame));
    setDraft(undefined);
  }
  function move(delta: number) {
    const index = history.index + delta;
    if (history.steps[index]) {
      setDraft(undefined);
      setHistory({ ...history, index });
    }
  }
  function startGesture(frame: Crop, corner?: Corner) {
    const [start, other] = pointers.current.values();
    gesture.current = start
      ? {
          start,
          frame,
          latest: frame,
          corner,
          distance: other ? distance(start, other) : undefined,
        }
      : null;
  }
  function pointerMove(e: PointerEvent<HTMLDivElement>) {
    const active = gesture.current;
    if (!active || !pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const [point, other] = pointers.current.values();
    const { start, frame } = active;
    if (other && active.distance) {
      const factor = active.distance / distance(point, other);
      const min = Math.min(
        bounds.width / frame.width,
        bounds.height / frame.height,
      );
      active.latest = scaleFrame(
        frame,
        source,
        frame.width / frame.height,
        Math.max(1, Math.min(8, min / factor)),
      );
    } else {
      const box = e.currentTarget.getBoundingClientRect();
      const dx = ((point.x - start.x) * bounds.width) / box.width;
      const dy = ((point.y - start.y) * bounds.height) / box.height;
      active.latest = active.corner
        ? resizeCorner(frame, source, active.corner, dx, dy)
        : fit(
            frame,
            source,
            frame.width,
            frame.height,
            frame.x + frame.width / 2 + dx,
            frame.y + frame.height / 2 + dy,
          );
    }
    setDraft(active.latest);
  }
  function endGesture(e: PointerEvent<HTMLDivElement>) {
    if (!pointers.current.delete(e.pointerId)) return;
    // Pointer-up can arrive before React renders the last move.
    const finalFrame = gesture.current?.latest ?? crop;
    startGesture(finalFrame);
    if (!pointers.current.size) commit(finalFrame);
  }
  const presets = ["1:1", "4:5", "3:4", "4:3", "16:9"];
  function ratio(label: string) {
    const [w, h] = label.split(":").map(Number);
    return w / h;
  }
  const selected = presets.find(
    (label) =>
      Math.abs(crop.width - crop.height * ratio(label)) <=
      Math.max(1, ratio(label)) / 2,
  );
  function slider(
    label: string,
    value: number,
    min: number,
    max: number,
    update: (n: number) => Crop,
  ) {
    return (
      <div className="grid grid-cols-[6rem_minmax(4rem,1fr)] items-center gap-3 text-sm font-medium">
        {label}
        <Slider
          className="h-11"
          disabled={min === max}
          aria-label={label}
          min={min}
          max={max}
          value={[value]}
          onValueChange={([n]) => setDraft(update(n))}
          onValueCommit={([n]) => commit(update(n))}
        />
      </div>
    );
  }
  return (
    <DialogContent
      onKeyDown={(e) => {
        if (
          !(e.target instanceof HTMLInputElement) &&
          (e.ctrlKey || e.metaKey) &&
          ["z", "y"].includes(e.key.toLowerCase())
        ) {
          e.preventDefault();
          move(e.shiftKey || e.key.toLowerCase() === "y" ? 1 : -1);
        }
      }}
      className="block max-h-[96dvh] w-[96vw] max-w-5xl overflow-y-auto overscroll-contain p-0 sm:max-w-5xl"
    >
      <div className="flex items-center justify-between gap-2 p-3">
        <div className="min-w-0">
          <DialogTitle className="wrap-anywhere">{t.edit}</DialogTitle>
          <bdi className="block truncate text-xs text-muted-foreground">
            {name}
          </bdi>
        </div>
        <div className="flex gap-1">
          <HistoryButtons history={history} move={move} locale={locale} />
          <Button
            type="button"
            variant="outline"
            size="icon-touch"
            title={t.compare}
            aria-label={t.compare}
            aria-pressed={comparing}
            className="touch-none"
            onPointerDown={(e) => {
              if (e.button === 0) {
                e.currentTarget.setPointerCapture(e.pointerId);
                setComparing(true);
              }
            }}
            onLostPointerCapture={() => setComparing(false)}
            onPointerUp={() => setComparing(false)}
            onPointerCancel={() => setComparing(false)}
            onKeyDown={(e) => {
              if (e.key === " " || e.key === "Enter") setComparing(true);
            }}
            onKeyUp={() => setComparing(false)}
            onBlur={() => setComparing(false)}
          >
            <Eye data-icon="inline-start" aria-hidden />
          </Button>
        </div>
      </div>
      <div className="grid md:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="grid h-[34dvh] place-items-center bg-foreground p-2 md:h-auto md:min-h-[48dvh]">
          <div
            role="group"
            aria-label={t.frame}
            tabIndex={showFrame ? 0 : -1}
            className={cn(
              "relative [--preview-height:calc(34dvh-1rem)] md:[--preview-height:calc(48dvh-1rem)] overflow-hidden bg-background select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background",
              showFrame && "cursor-move touch-none",
            )}
            style={{
              width: `min(100%, calc(var(--preview-height) * ${view.width / view.height}))`,
              aspectRatio: view.width / view.height,
            }}
            onPointerDown={(e) => {
              if (!showFrame || e.button !== 0 || pointers.current.size >= 2)
                return;
              e.currentTarget.setPointerCapture(e.pointerId);
              pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
              const corner = (e.target as HTMLElement).dataset.corner as
                Corner | undefined;
              startGesture(crop, corner);
            }}
            onPointerMove={pointerMove}
            onPointerUp={endGesture}
            onPointerCancel={endGesture}
            onKeyDown={(e) => {
              if (!showFrame) return;
              const dirs: Record<string, number[]> = {
                ArrowLeft: [-1, 0],
                ArrowRight: [1, 0],
                ArrowUp: [0, -1],
                ArrowDown: [0, 1],
              };
              const dir = dirs[e.key];
              if (!dir) return;
              e.preventDefault();
              const amount = e.shiftKey ? 10 : 1;
              if (e.altKey) {
                commit(
                  resizeCorner(
                    crop,
                    source,
                    "se",
                    dir[0] * amount,
                    dir[1] * amount,
                  ),
                );
                return;
              }
              commit(
                fit(
                  crop,
                  source,
                  crop.width,
                  crop.height,
                  crop.x + crop.width / 2 + dir[0] * amount,
                  crop.y + crop.height / 2 + dir[1] * amount,
                ),
              );
            }}
          >
            <EditorPreview
              source={source}
              frame={preview}
              selectionOnly={adjusting && !comparing}
            />
            {showFrame && (
              <div
                className="pointer-events-none absolute outline-2 -outline-offset-2 outline-background shadow-[0_0_0_100vmax_rgb(0_0_0/55%)]"
                style={{
                  left: (100 * crop.x) / bounds.width + "%",
                  top: (100 * crop.y) / bounds.height + "%",
                  width: (100 * crop.width) / bounds.width + "%",
                  height: (100 * crop.height) / bounds.height + "%",
                }}
              >
                <div className="absolute inset-x-1/3 inset-y-0 border-x border-background/60" />
                <div className="absolute inset-x-0 inset-y-1/3 border-y border-background/60" />
                {Object.entries(corners).map(([corner, position]) => (
                  <span
                    key={corner}
                    aria-hidden
                    data-corner={corner}
                    className={cn(
                      "pointer-events-auto absolute size-5 max-h-[45%] max-w-[45%] pointer-coarse:size-11 before:absolute before:size-4 before:max-h-full before:max-w-full before:border-background before:drop-shadow-md hover:before:border-primary",
                      position,
                    )}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-2 px-3 pt-2">
          <ToggleGroup
            type="single"
            variant="outline"
            size="touch"
            aria-label={t.edit}
            value={adjusting ? "adjust" : "crop"}
            onValueChange={(v) => {
              if (v) setAdjusting(v === "adjust");
            }}
          >
            <ToggleGroupItem className="flex-1" value="crop">
              {t.crop}
            </ToggleGroupItem>
            <ToggleGroupItem className="flex-1" value="adjust">
              <SlidersHorizontal data-icon="inline-start" aria-hidden />
              {t.adjust}
            </ToggleGroupItem>
          </ToggleGroup>
          {adjusting ? (
            <>
              <DialogDescription className="sr-only">
                {t.compare}
              </DialogDescription>
              {channels.map((key) => {
                const value = crop.adjustments?.[key] ?? 0;
                return (
                  <div
                    key={key}
                    className="grid grid-cols-[minmax(0,1fr)_2.5rem] items-center gap-2"
                  >
                    {slider(t[key], value, -100, 100, (n) => ({
                      ...current,
                      adjustments: {
                        ...neutral,
                        ...current.adjustments,
                        [key]: n,
                      },
                    }))}
                    <output className="text-right tabular-nums">
                      {value > 0 ? "+" : ""}
                      {value}
                    </output>
                  </div>
                );
              })}
            </>
          ) : (
            <>
              <div className="flex justify-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="icon-touch"
                  aria-label={t.rotate}
                  title={t.rotate}
                  onClick={() => commit(rotate(crop, source))}
                >
                  <RotateCw data-icon="inline-start" aria-hidden />
                </Button>

                {(
                  [
                    ["flipX", FlipVertical2],
                    ["flipY", FlipHorizontal2],
                  ] as const
                ).map(([axis, Icon]) => (
                  <Button
                    type="button"
                    key={axis}
                    variant="outline"
                    size="icon-touch"
                    title={t[axis]}
                    aria-label={t[axis]}
                    aria-pressed={!!crop[axis]}
                    onClick={() => commit(flip(crop, source, axis))}
                  >
                    <Icon data-icon="inline-start" aria-hidden />
                  </Button>
                ))}
              </div>
              <div className="flex items-end justify-between gap-2 sm:items-center pointer-coarse:items-end">
                <p className="my-auto font-medium tabular-nums max-sm:sr-only pointer-coarse:sr-only">
                  {crop.width} × {crop.height} px
                </p>
                <FieldGroup className="hidden min-w-0 flex-1 flex-row gap-2 max-sm:flex pointer-coarse:flex">
                  {(["width", "height"] as const).map((axis) => (
                    <Field key={axis} className="min-w-0 gap-1">
                      <FieldLabel htmlFor={axis}>{t[axis]} (px)</FieldLabel>
                      <Input
                        id={axis}
                        className="h-11"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={
                          editing?.axis === axis ? editing.value : crop[axis]
                        }
                        onFocus={(e) => e.currentTarget.select()}
                        onChange={(e) => {
                          const value = e.currentTarget.value;
                          if (!/^\d*$/.test(value)) return;
                          setEditing({ axis, value });
                          const n = Number(value);
                          setDraft(
                            n > 0
                              ? fit(
                                  current,
                                  source,
                                  axis === "width" ? n : current.width,
                                  axis === "height" ? n : current.height,
                                )
                              : undefined,
                          );
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") e.currentTarget.blur();
                        }}
                        onBlur={() => {
                          setEditing(undefined);
                          if (draft) commit(draft);
                        }}
                      />
                    </Field>
                  ))}
                </FieldGroup>
              </div>

              <ToggleGroup
                type="single"
                variant="outline"
                size="touch"
                aria-label={t.ratio}
                className="justify-center"
                value={selected ?? ""}
                onValueChange={(label) => {
                  if (!label) return;
                  commit(scaleFrame(crop, source, ratio(label), 1));
                }}
              >
                {presets.map((label) => (
                  <ToggleGroupItem
                    className="max-sm:grow"
                    key={label}
                    value={label}
                  >
                    {label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              {slider(
                t.zoom,
                Math.round(zoom * 100),
                100,
                Math.max(800, Math.round(zoom * 100)),
                (v) =>
                  scaleFrame(
                    current,
                    source,
                    current.width / current.height,
                    v / 100,
                  ),
              )}
              <DialogDescription>{t.help}</DialogDescription>
            </>
          )}
        </div>
      </div>
      <div className="sticky bottom-0 flex flex-wrap justify-end gap-2 bg-background p-3">
        <Button
          type="button"
          variant="outline"
          size="icon-touch"
          className="mr-auto"
          title={t.reset}
          aria-label={t.reset}
          disabled={sameCrop(crop, original(source))}
          onClick={() => commit(original(source))}
        >
          <RotateCcw data-icon="inline-start" aria-hidden />
        </Button>
        <Button type="button" size="touch" variant="outline" onClick={close}>
          {t.cancel}
        </Button>
        <Button
          type="button"
          size="touch"
          onClick={() => {
            onApply(record(history, crop));
            close();
          }}
        >
          {t.apply}
        </Button>
      </div>
    </DialogContent>
  );
}
