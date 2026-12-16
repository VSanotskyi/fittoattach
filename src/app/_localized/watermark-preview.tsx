import { useEffect, useRef, useState, type PointerEvent } from "react";
import { renderWatermark, type Mark } from "@/lib/image-processing/watermark";
import { readBitmap, hasMark } from "@/lib/image-processing/watermark-batch";
import { cn } from "@/lib/utils";

function useBitmap(file?: File) {
  const [loaded, setLoaded] = useState<{ file: File; image?: ImageBitmap }>();
  useEffect(() => {
    if (!file) return;
    const job = new AbortController();
    let bitmap: ImageBitmap | undefined;
    readBitmap(file, job.signal, true).then(
      (image) => {
        if (job.signal.aborted) image.close();
        else {
          bitmap = image;
          setLoaded({ file, image });
        }
      },
      () => {
        if (!job.signal.aborted) setLoaded({ file });
      },
    );
    return () => {
      job.abort();
      bitmap?.close();
    };
  }, [file]);
  // Undo can restore the same logo File after its previous bitmap was closed.
  if (!file || loaded?.file !== file || loaded.image?.width === 0) return;
  return loaded;
}

type Position = Pick<Mark, "x" | "y">;
const clamp = (v: number) => Math.max(0, Math.min(1, v));

export function WatermarkPreview({
  file,
  mark,
  move,
  disabled,
  onMove,
  onFailure,
}: {
  file: File;
  mark: Mark;
  move: string;
  disabled: boolean;
  onMove: (pos: Position) => void;
  onFailure: () => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const photo = useBitmap(file);
  const logo = useBitmap(mark.logo);
  const [draft, setDraft] = useState<Position>();
  const active = hasMark(mark) && !disabled && !mark.repeat;
  // Prevent a drag from swallowing the next toolbar tap on mobile.
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !active) return;
    function start(event: TouchEvent) {
      if (event.cancelable) event.preventDefault();
    }
    canvas.addEventListener("touchstart", start, { passive: false });
    return () => canvas.removeEventListener("touchstart", start);
  }, [active]);
  const failed = (photo && !photo.image) || (logo && !logo.image);
  const ready = photo?.image && (!mark.logo || logo?.image);
  useEffect(() => {
    if (failed) {
      onFailure();
      return;
    }
    const canvas = ref.current;
    if (!canvas || !photo?.image || !ready) return;
    try {
      renderWatermark(canvas, photo.image, { ...mark, ...draft }, logo?.image);
    } catch {
      onFailure();
    }
  }, [photo, logo, mark, draft, failed, ready, onFailure]);
  function position(e: PointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: clamp((e.clientX - rect.left) / rect.width),
      y: clamp((e.clientY - rect.top) / rect.height),
    };
  }
  return (
    <canvas
      ref={ref}
      hidden={!ready}
      width={photo?.image?.width}
      height={photo?.image?.height}
      className={cn(
        "mx-auto h-auto max-h-[45svh] max-w-full rounded-lg bg-muted focus-visible:outline-2 focus-visible:outline-ring",
        active && "touch-none cursor-move",
      )}
      aria-label={move}
      tabIndex={active ? 0 : -1}
      onPointerDown={(e) => {
        if (!active || !e.isPrimary || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        setDraft(position(e));
      }}
      onPointerMove={(e) => {
        if (active && e.currentTarget.hasPointerCapture(e.pointerId))
          setDraft(position(e));
      }}
      onPointerUp={(e) => {
        if (active && e.currentTarget.hasPointerCapture(e.pointerId))
          onMove(position(e));
        setDraft(undefined);
      }}
      onLostPointerCapture={() => setDraft(undefined)}
      onKeyDown={(e) => {
        if (!active) return;
        const dx =
          Number(e.key === "ArrowRight") - Number(e.key === "ArrowLeft");
        const dy = Number(e.key === "ArrowDown") - Number(e.key === "ArrowUp");
        if (!dx && !dy) return;
        e.preventDefault();
        onMove({ x: clamp(mark.x + dx * 0.02), y: clamp(mark.y + dy * 0.02) });
      }}
    />
  );
}
