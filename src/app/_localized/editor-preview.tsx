import { useEffect, useRef, useState } from "react";
import { adjustColors } from "@/lib/image-processing/adjustments";
import { oriented, type Crop, type Size } from "@/lib/image-processing/crop";

export function EditorPreview({
  source,
  frame,
  selectionOnly,
}: {
  source: Size & { url: string };
  frame: Crop;
  selectionOnly: boolean;
}) {
  const [image, setImage] = useState<HTMLImageElement>();
  const canvas = useRef<HTMLCanvasElement>(null);
  const bounds = oriented(source, frame.turns);
  const view = selectionOnly ? frame : { ...bounds, x: 0, y: 0 };
  const { adjustments } = frame;
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d", { willReadFrequently: true });
    if (!image || !ctx || !adjustments) return;
    ctx.canvas.width = image.naturalWidth;
    ctx.canvas.height = image.naturalHeight;
    ctx.drawImage(image, 0, 0);
    adjustColors(ctx, adjustments);
  }, [image, adjustments]);
  return (
    <div
      className="pointer-events-none absolute"
      style={{
        left: (100 * (bounds.width / 2 - view.x)) / view.width + "%",
        top: (100 * (bounds.height / 2 - view.y)) / view.height + "%",
        width: (100 * source.width) / view.width + "%",
        height: (100 * source.height) / view.height + "%",
        transform: `translate(-50%, -50%) scale(${frame.flipX ? -1 : 1},${frame.flipY ? -1 : 1}) rotate(${frame.turns * 90}deg)`,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- Bounded local preview, never uploaded. */}
      <img
        src={source.url}
        alt=""
        draggable={false}
        onLoad={(e) => setImage(e.currentTarget)}
        className="size-full"
        hidden={!!adjustments}
      />
      {adjustments && <canvas ref={canvas} className="size-full" />}
    </div>
  );
}
