"use client";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import { useRef, useState, type PointerEvent } from "react";
import {
  Crop as CropIcon,
  Undo2,
  Redo2,
  RotateCw,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  fit,
  oriented,
  original,
  record,
  rotate,
  sameCrop,
  scaleFrame,
  type Crop,
  type History,
} from "@/lib/image-processing/crop";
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
            <CropIcon data-icon="inline-start" aria-hidden />
            {t.crop}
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
  const current = history.steps[history.index];
  const crop = draft ?? current;
  const bounds = oriented(source, crop.turns);
  const [free, setFree] = useState(false);
  const zoom = Math.min(bounds.width / crop.width, bounds.height / crop.height);
  const pointers = useRef(new Map<number, Point>());
  const gesture = useRef<{
    start: Point;
    frame: Crop;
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
  function startGesture(frame: Crop) {
    const [start, other] = pointers.current.values();
    gesture.current = start
      ? { start, frame, distance: other ? distance(start, other) : undefined }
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
      setDraft(
        scaleFrame(
          frame,
          source,
          frame.width / frame.height,
          Math.max(1, Math.min(8, min / factor)),
        ),
      );
    } else {
      const box = e.currentTarget.getBoundingClientRect();
      setDraft(
        fit(
          frame,
          source,
          frame.width,
          frame.height,
          frame.x +
            frame.width / 2 +
            ((point.x - start.x) * bounds.width) / box.width,
          frame.y +
            frame.height / 2 +
            ((point.y - start.y) * bounds.height) / box.height,
        ),
      );
    }
  }
  function endGesture(e: PointerEvent<HTMLDivElement>) {
    if (!pointers.current.delete(e.pointerId)) return;
    startGesture(crop);
    if (!pointers.current.size) commit(crop);
  }
  const presets = ["1:1", "4:5", "3:4", "4:3", "16:9"];
  function ratio(label: string) {
    if (label === t.full) return bounds.width / bounds.height;
    const [w, h] = label.split(":").map(Number);
    return w / h;
  }
  const choices = [t.full, t.free, ...presets];
  const selected = free
    ? t.free
    : choices.find(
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
      <div className="grid grid-cols-[auto_minmax(4rem,1fr)] items-center gap-3 text-sm font-medium">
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
          (e.ctrlKey || e.metaKey) &&
          ["z", "y"].includes(e.key.toLowerCase())
        ) {
          e.preventDefault();
          move(e.shiftKey || e.key.toLowerCase() === "y" ? 1 : -1);
        }
      }}
      className="block max-h-[96dvh] w-[96vw] max-w-2xl overflow-y-auto overscroll-contain p-0 sm:max-w-2xl"
    >
      <div className="flex items-center justify-between gap-2 p-3">
        <div className="min-w-0">
          <DialogTitle className="wrap-anywhere">{t.crop}</DialogTitle>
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
            aria-label={t.rotate}
            title={t.rotate}
            onClick={() => commit(rotate(crop, source))}
          >
            <RotateCw data-icon="inline-start" aria-hidden />
          </Button>
        </div>
      </div>
      <div className="grid place-items-center bg-foreground p-2">
        <div
          role="group"
          aria-label={t.frame}

          tabIndex={0}
          className="relative cursor-move touch-none overflow-hidden bg-background select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background"
          style={{
            width: `min(100%, ${(38 * bounds.width) / bounds.height}dvh)`,
            aspectRatio: bounds.width / bounds.height,
          }}
          onPointerDown={(e) => {
            if (e.button !== 0 || pointers.current.size >= 2) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
            startGesture(crop);
          }}
          onPointerMove={pointerMove}
          onPointerUp={endGesture}
          onPointerCancel={endGesture}
          onKeyDown={(e) => {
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
          {/* eslint-disable-next-line @next/next/no-img-element -- Bounded local preview, never uploaded. */}
          <img
            draggable={false}
            alt=""
            src={source.url}
            className="pointer-events-none absolute top-1/2 left-1/2 max-w-none"
            style={{
              width: (100 * source.width) / bounds.width + "%",
              height: (100 * source.height) / bounds.height + "%",
              transform: `translate(-50%, -50%) rotate(${crop.turns * 90}deg)`,
            }}
          />
          <div
            className="pointer-events-none absolute border-2 border-background shadow-[0_0_0_100vmax_rgb(0_0_0/55%)]"
            style={{
              left: (100 * crop.x) / bounds.width + "%",
              top: (100 * crop.y) / bounds.height + "%",
              width: (100 * crop.width) / bounds.width + "%",
              height: (100 * crop.height) / bounds.height + "%",
            }}
          >
            <div className="absolute inset-x-1/3 inset-y-0 border-x border-background/60" />
            <div className="absolute inset-x-0 inset-y-1/3 border-y border-background/60" />
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-2 px-3 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-1">
          <p className="font-medium tabular-nums">
            {crop.width} × {crop.height} px
          </p>
          <Button
            type="button"
            size="touch"
            variant="ghost"
            disabled={sameCrop(crop, original(source)) && !free}
            onClick={() => {
              commit(original(source));
              setFree(false);
            }}
          >
            <RotateCcw data-icon="inline-start" aria-hidden />
            {t.reset}
          </Button>
        </div>
        <DialogDescription>{t.help}</DialogDescription>
        <ToggleGroup
          type="single"
          variant="outline"
          size="touch"
          aria-label={t.ratio}
          className="grid grid-cols-10 sm:flex sm:justify-center"
          value={selected ?? ""}
          onValueChange={(label) => {
            if (!label) return;
            setFree(label === t.free);
            if (label !== t.free)
              commit(scaleFrame(crop, source, ratio(label), 1));
          }}
        >
          {choices.map((label) => (
            <ToggleGroupItem
              className={
                label === t.full || label === t.free
                  ? "col-span-5"
                  : "col-span-2"
              }
              key={label}
              value={label}
            >
              {label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        {free ? (
          <>
            {slider(t.width, crop.width, 1, bounds.width, (w) =>
              fit(current, source, w, current.height),
            )}
            {slider(t.height, crop.height, 1, bounds.height, (h) =>
              fit(current, source, current.width, h),
            )}
          </>
        ) : (
          slider(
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
          )
        )}
      </div>
      <div className="sticky bottom-0 flex flex-wrap justify-end gap-2 bg-background p-3">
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
