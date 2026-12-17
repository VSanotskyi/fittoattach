import type { RefObject } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";

export function ConfirmReplacement({
  open,
  opener,
  title,
  confirm,
  cancel,
  dismiss,
  accept,
}: {
  open: boolean;
  opener: RefObject<HTMLButtonElement | null>;
  title: string;
  confirm: string;
  cancel: string;
  dismiss: () => void;
  accept: () => void;
}) {
  return (
    <Dialog
      open={open}
      onOpenChange={(open) => {
        if (!open) dismiss();
      }}
    >
      <DialogContent
        aria-describedby={undefined}
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          opener.current?.focus();
        }}
      >
        <DialogTitle>{title}</DialogTitle>
        <div className="flex flex-wrap gap-2">
          <DialogClose asChild>
            <Button size="touch" variant="outline">
              {cancel}
            </Button>
          </DialogClose>
          <DialogClose asChild>
            <Button size="touch" variant="destructive" onClick={accept}>
              {confirm}
            </Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
