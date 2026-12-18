import { Slider } from "@/components/ui/slider";
import { useRef, useState, type PointerEvent } from "react";
import { ChevronLeft, ChevronRight, PenLine, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  inkBounds,
  inkPath,
  padHeight,
  padWidth,
  signatureBox,
  type Position,
  type Stroke,
  type Point,
} from "@/lib/signature";
import type { signaturePreview } from "@/lib/pdf-pages";
import type { ActionCopy } from "./pdf-actions-copy";
import type { Locale } from "./locales";
import { pdfLabels } from "./pdf-labels";
import { cropLabels } from "./crop-labels";

export type View = Awaited<ReturnType<typeof signaturePreview>>;
const arrows: Record<string, Point> = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowRight: { x: 1, y: 0 },
  ArrowLeft: { x: -1, y: 0 },
};
const clamp = (n: number, limit = 100) =>
  Math.round(Math.max(0, Math.min(n, limit)));
function point(e: PointerEvent<SVGSVGElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  return {
    x: clamp(((e.clientX - r.left) * padWidth) / r.width, padWidth),
    y: clamp(((e.clientY - r.top) * padHeight) / r.height, padHeight),
  };
}
function ink(path: string) {
  return (
    <path
      d={path}
      fill="none"
      stroke="#142959"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}
export function SignatureEditor({
  view,
  count,
  locale,
  copy,
  changePage,
  change,
  placed,
  position,
  strokes,
  busy,
}: {
  view: View;
  count: number;
  locale: Locale;
  copy: ActionCopy["sign-pdf"];
  changePage: (page: number) => void;
  change: (edit: Partial<Signature>) => void;
  busy: boolean;
} & Signature) {
  const [cursor, setCursor] = useState({ x: 30, y: 50 });
  const [down, setDown] = useState(false);
  const drag = useRef<Point | null>(null);
  const t = pdfLabels[locale],
    path = inkPath(strokes);
  const bounds = inkBounds(strokes);
  const box = bounds && signatureBox(position, view.aspect, bounds);
  function append(p: Point) {
    const last = strokes.at(-1);
    if (!last || (last.at(-1)?.x === p.x && last.at(-1)?.y === p.y)) return;
    change({ strokes: strokes.with(-1, [...last, p]) });
  }
  function move(x: number, y: number) {
    change({ position: { ...position, x: clamp(x), y: clamp(y) } });
  }
  return (
    <>
      <p className="text-sm text-muted-foreground">{copy.answer}</p>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-medium">{copy.pad}</span>
        <Button
          variant="outline"
          size="icon-touch"
          aria-label={cropLabels[locale].undo}
          disabled={!strokes.length}
          onClick={() => {
            setDown(false);
            change({ strokes: strokes.slice(0, -1), placed: false });
          }}
        >
          <Undo2 />
        </Button>
      </div>
      <svg
        role="application"
        aria-label={copy.pad}
        aria-describedby="ink-keys"
        viewBox={`0 0 ${padWidth} ${padHeight}`}
        tabIndex={busy ? -1 : 0}
        className="group block w-full touch-none cursor-crosshair rounded-lg bg-white ring-1 ring-border focus-visible:outline-2 focus-visible:outline-ring"
        onPointerDown={(e) => {
          if (busy || !e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          setDown(false);
          change({ strokes: [...strokes, [point(e)]] });
        }}
        onPointerMove={(e) => {
          if (
            !busy &&
            e.isPrimary &&
            e.currentTarget.hasPointerCapture(e.pointerId)
          )
            append(point(e));
        }}
        onPointerUp={(e) => {
          if (
            !busy &&
            e.isPrimary &&
            e.currentTarget.hasPointerCapture(e.pointerId)
          )
            append(point(e));
        }}
        onKeyDown={(e) => {
          if (busy) return;
          if (e.key === " ") {
            e.preventDefault();
            if (e.repeat) return;
            if (!down) change({ strokes: [...strokes, [cursor]] });
            setDown(!down);
            return;
          }
          const delta = arrows[e.key];
          if (!delta) return;
          e.preventDefault();
          const step = e.shiftKey ? 10 : 2;
          const next = {
            x: clamp(cursor.x + delta.x * step, padWidth),
            y: clamp(cursor.y + delta.y * step, padHeight),
          };
          setCursor(next);
          if (down) append(next);
        }}
        onBlur={() => setDown(false)}
      >
        {ink(path)}
        <circle
          className="hidden group-focus-visible:block"
          cx={cursor.x}
          cy={cursor.y}
          r={3}
          stroke="#142959"
          fill={down ? "#142959" : "white"}
        />
      </svg>
      <p id="ink-keys" className="text-sm text-muted-foreground">
        {copy.keyboard}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          variant="outline"
          size="icon-touch"
          aria-label={t.previous}
          disabled={view.number === 1}
          onClick={() => changePage(view.number - 1)}
        >
          <ChevronLeft />
        </Button>
        <span role="status">
          {t.page} {view.number} / {count}
        </span>
        <Button
          variant="outline"
          size="icon-touch"
          aria-label={t.next}
          disabled={view.number === count}
          onClick={() => changePage(view.number + 1)}
        >
          <ChevronRight />
        </Button>
      </div>
      <div
        className="relative mx-auto w-full bg-white ring-1 ring-border"
        style={{
          aspectRatio: view.aspect,
          maxWidth: Math.min(640, 700 * view.aspect),
          backgroundImage: "url(" + view.image + ")",
          backgroundSize: "100% 100%",
        }}
      >
        {placed && bounds && box && (
          <div
            role="application"
            tabIndex={busy ? -1 : 0}
            aria-label={copy.move}
            className="absolute cursor-move touch-none before:absolute before:top-1/2 before:left-1/2 before:size-full before:min-h-11 before:min-w-11 before:-translate-1/2 outline-1 outline-dashed outline-primary focus-visible:outline-2 focus-visible:outline-ring"
            style={{
              left: box.left * 100 + "%",
              top: box.top * 100 + "%",
              width: box.width * 100 + "%",
              height: box.height * 100 + "%",
            }}
            onPointerDown={(e) => {
              if (busy || !e.isPrimary) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              const r = e.currentTarget.getBoundingClientRect();
              drag.current = { x: e.clientX - r.left, y: e.clientY - r.top };
            }}
            onPointerMove={(e) => {
              const el = e.currentTarget;
              if (busy || !drag.current || !el.hasPointerCapture(e.pointerId))
                return;
              const r = el.parentElement!.getBoundingClientRect();
              move(
                (100 * (e.clientX - r.left - drag.current.x)) /
                  Math.max(1, r.width * (1 - box.width)),
                (100 * (e.clientY - r.top - drag.current.y)) /
                  Math.max(1, r.height * (1 - box.height)),
              );
            }}
            onKeyDown={(e) => {
              const delta = arrows[e.key];
              if (busy || !delta) return;
              e.preventDefault();
              move(position.x + delta.x, position.y + delta.y);
            }}
          >
            <svg
              className="pointer-events-none block w-full h-full"
              viewBox={`0 0 ${bounds.width} ${bounds.height}`}
            >
              {ink(inkPath(strokes, bounds))}
            </svg>
          </div>
        )}
      </div>
      {placed && (
        <>
          <p className="text-sm text-muted-foreground">{copy.move}</p>
          <div>
            {copy.size} · {position.size}%
            <Slider
              aria-label={copy.size}
              min={10}
              max={90}
              disabled={busy}
              value={[position.size]}
              onValueChange={([size]) =>
                change({ position: { ...position, size } })
              }
            />
          </div>
        </>
      )}
      <Button
        className="w-fit"
        size="touch"
        variant={placed ? "outline" : "default"}
        disabled={!path}
        onClick={() => change({ placed: !placed })}
      >
        {placed ? <Undo2 /> : <PenLine />}
        {placed ? copy.undo : copy.place}
      </Button>
    </>
  );
}
export type Signature = {
  position: Position;
  placed: boolean;
  strokes: Stroke[];
};
