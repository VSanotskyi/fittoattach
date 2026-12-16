import { GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
export function PageHandle({
  i,
  label,
  disabled,
  move,
  target,
  setTarget,
}: {
  i: number;
  label: string;
  disabled: boolean;
  move: (from: number, to: number) => void;
  target?: number;
  setTarget: (n?: number) => void;
}) {
  return (
    <Button
      size="icon-touch"
      variant="ghost"
      className="touch-none cursor-grab"
      aria-label={label}
      disabled={disabled}
      onPointerDown={(e) => {
        if (e.button === 0) e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
        const row = document
          .elementFromPoint(e.clientX, e.clientY)
          ?.closest<HTMLElement>("li[data-page]");
        setTarget(row ? Number(row.dataset.page) : undefined);
        if (e.clientY < 50 || e.clientY > innerHeight - 50)
          window.scrollBy(0, e.clientY < 50 ? -20 : 20);
      }}
      onPointerUp={() => {
        if (target !== undefined) move(i, target);
        setTarget(undefined);
      }}
      onLostPointerCapture={() => setTarget(undefined)}
      onKeyDown={(e) => {
        if (e.key === "ArrowUp" || e.key === "ArrowDown") {
          e.preventDefault();
          move(i, i + (e.key === "ArrowUp" ? -1 : 1));
        }
      }}
    >
      <GripVertical />
    </Button>
  );
}
