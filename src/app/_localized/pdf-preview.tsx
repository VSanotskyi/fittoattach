import { useEffect, useRef, useState, type ReactElement } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Maximize,
  Minus,
  Plus,
  X,
} from "lucide-react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { openPdf, pageFile } from "@/lib/pdf-pages";
import type { Dictionary } from "./dictionaries";
import type { Locale } from "./locales";
import { pdfLabels } from "./pdf-labels";

type Source =
  | { file: File; count: number; single?: { number: number; rotation: number } }
  | { pdf: PDFDocumentProxy; number: number; rotation?: number }
  | { url: string };
type Props = {
  source: Source;
  label: string;
  text: Dictionary["photo"];
  locale: Locale;
};

export function PdfPreview({
  children,
  ...props
}: Props & { children: ReactElement }) {
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent fullScreen aria-describedby={undefined}>
        <Pages {...props} />
      </DialogContent>
    </Dialog>
  );
}

function Pages(props: Props) {
  const [page, setPage] = useState(1);
  const { source, locale } = props;
  const file = "file" in source ? source.file : undefined;
  const [doc, setDoc] = useState<PDFDocumentProxy | null>();
  useEffect(() => {
    if (!file) return;
    const controller = new AbortController();
    openPdf(file, controller.signal)
      .then((pdf) => {
        if (!controller.signal.aborted) setDoc(pdf);
      })
      .catch(() => {
        if (!controller.signal.aborted) setDoc(null);
      });
    return () => controller.abort();
  }, [file]);
  if (!("file" in source)) return <Reader {...props} />;
  if (source.single)
    return (
      <Reader
        {...props}
        source={doc ? { pdf: doc, ...source.single } : source}
        loadFailed={doc === null}
      />
    );
  const t = pdfLabels[locale];
  return (
    <Reader
      {...props}
      key={page}
      source={doc ? { pdf: doc, number: page } : source}
      loadFailed={doc === null}
      label={t.page + " " + page + " / " + source.count}
      navigation={
        <>
          <Button
            variant="ghost"
            size="icon-touch"
            aria-label={t.previous}
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            <ChevronLeft />
          </Button>
          <Button
            variant="ghost"
            size="icon-touch"
            aria-label={t.next}
            disabled={page === source.count}
            onClick={() => setPage(page + 1)}
          >
            <ChevronRight />
          </Button>
        </>
      }
    />
  );
}

type Point = { x: number; y: number };
const fit = { x: 0, y: 0, scale: 1 };
const maxScale = 8;

function gesture(points: Map<number, Point>) {
  const [a, b] = points.values();
  return b
    ? {
        x: (a.x + b.x) / 2,
        y: (a.y + b.y) / 2,
        distance: Math.hypot(b.x - a.x, b.y - a.y),
      }
    : { ...a, distance: 0 };
}

function Reader({
  source,
  label,
  text,
  locale,
  loadFailed,
  navigation,
}: Props & { loadFailed?: boolean; navigation?: ReactElement }) {
  const t = pdfLabels[locale];
  const [rendered, setRendered] = useState<string>();
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [view, setView] = useState(fit);
  const image = useRef<HTMLImageElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, Point>());
  const url =
    "file" in source ? undefined : "url" in source ? source.url : rendered;
  const pdf = "pdf" in source ? source.pdf : undefined;
  const rotation = "rotation" in source ? source.rotation : 0;
  const number = "number" in source ? source.number : undefined;

  // Only the open dialog renders a full page. The batch owns result URLs.
  useEffect(() => {
    if (!pdf || !number) return;
    const controller = new AbortController();
    let owned: string | undefined;
    pageFile(pdf, number, controller.signal, rotation)
      .then((file) => {
        if (controller.signal.aborted) return;
        owned = URL.createObjectURL(file);
        setRendered(owned);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => {
      controller.abort();
      if (owned) URL.revokeObjectURL(owned);
    };
  }, [pdf, number, rotation]);

  useEffect(() => {
    const observer = new ResizeObserver(() => setView(fit));
    observer.observe(area.current!);
    return () => observer.disconnect();
  }, []);

  // Keep the point under the pinch midpoint stationary, then clamp to the page edges.
  function move(factor: number, dx = 0, dy = 0, anchor?: Point) {
    if (!ready || !image.current || !area.current) return;
    const rect = area.current.getBoundingClientRect();
    const { clientWidth: w, clientHeight: h } = image.current;
    const x = anchor ? anchor.x - rect.left - rect.width / 2 : 0;
    const y = anchor ? anchor.y - rect.top - rect.height / 2 : 0;
    setView((old) => {
      const scale = Math.min(maxScale, Math.max(1, old.scale * factor));
      const ratio = scale / old.scale;
      function clamp(value: number, edge: number) {
        const bound = Math.max(0, edge / 2);
        return Math.max(-bound, Math.min(bound, value));
      }
      return {
        scale,
        x: clamp(x + (old.x - x) * ratio + dx, w * scale - rect.width),
        y: clamp(y + (old.y - y) * ratio + dy, h * scale - rect.height),
      };
    });
  }

  return (
    <>
      <div className="flex items-center justify-between gap-2 px-3 py-1">
        <DialogTitle className="truncate">{label}</DialogTitle>
        {navigation}
        <DialogClose asChild>
          <Button
            variant="ghost"
            size="icon-touch"
            aria-label={text.closePreview}
          >
            <X aria-hidden />
          </Button>
        </DialogClose>
      </div>
      <div
        ref={area}
        tabIndex={0}
        role="region"
        aria-label={label}
        className="flex min-h-0 touch-none items-center justify-center overflow-hidden bg-muted select-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
        onKeyDown={(e) => {
          switch (e.key) {
            case "+":
            case "=":
              move(1.5);
              break;
            case "-":
              move(1 / 1.5);
              break;
            case "0":
              setView(fit);
              break;
            case "ArrowLeft":
              move(1, 60);
              break;
            case "ArrowRight":
              move(1, -60);
              break;
            case "ArrowUp":
              move(1, 0, 60);
              break;
            case "ArrowDown":
              move(1, 0, -60);
              break;
            default:
              return;
          }
          e.preventDefault();
        }}
        onPointerDown={(e) => {
          if (!ready || e.button !== 0 || pointers.current.size >= 2) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        }}
        onLostPointerCapture={(e) => pointers.current.delete(e.pointerId)}
        onPointerMove={(e) => {
          const active = pointers.current;
          if (!active.has(e.pointerId)) return;
          const before = gesture(active);
          active.set(e.pointerId, { x: e.clientX, y: e.clientY });
          const after = gesture(active);
          move(
            before.distance ? after.distance / before.distance : 1,
            after.x - before.x,
            after.y - before.y,
            before,
          );
        }}
      >
        {failed || loadFailed ? (
          <p role="alert">{text.previewUnavailable}</p>
        ) : url ? (
          // eslint-disable-next-line @next/next/no-img-element -- Local full-size image
          <img
            ref={image}
            src={url}
            alt={label}
            draggable={false}
            onLoad={() => setReady(true)}
            onError={() => setFailed(true)}
            className="pointer-events-none max-h-full max-w-full shrink-0"
            style={{
              transform: `translate(${view.x}px,${view.y}px) scale(${view.scale})`,
            }}
          />
        ) : (
          <p role="status">{t.loading}</p>
        )}
      </div>
      <div className="flex items-center justify-center gap-2 py-1">
        <Button
          size="icon-touch"
          variant="outline"
          disabled={!ready || view.scale <= 1}
          aria-label={t.zoomOut}
          onClick={() => move(1 / 1.5)}
        >
          <Minus aria-hidden />
        </Button>
        <output className="w-16 text-center tabular-nums">
          {Math.round(view.scale * 100)}%
        </output>
        <Button
          size="icon-touch"
          variant="outline"
          disabled={!ready || view.scale >= maxScale}
          aria-label={t.zoomIn}
          onClick={() => move(1.5)}
        >
          <Plus aria-hidden />
        </Button>
        <Button
          size="icon-touch"
          variant="ghost"
          disabled={!ready}
          aria-label={t.fit}
          title={t.fit}
          onClick={() => setView(fit)}
        >
          <Maximize aria-hidden />
        </Button>
      </div>
    </>
  );
}
