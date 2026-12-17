"use client";

import { lazy, Suspense, useEffect, useState } from "react";
import { Download, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import type { Locale } from "./locales";
import type { OfflineCopy } from "./offline-copy";

const Packs = lazy(() =>
  import("./offline-packs").catch(() => ({
    default: ({ copy }: { copy: OfflineCopy }) => (
      <p role="alert">{copy.failed}</p>
    ),
  })),
);

type InstallEvent = Event & { prompt: () => Promise<unknown> };

export function OfflineTools({
  locale,
  copy,
}: {
  locale: Locale;
  copy: OfflineCopy;
}) {
  const [view, setView] = useState<"closed" | "tools" | "confirm">("closed");
  const [prompt, setPrompt] = useState<InstallEvent>();
  const [installed, setInstalled] = useState(false);
  useEffect(() => {
    function offer(event: Event) {
      event.preventDefault();
      setPrompt(event as InstallEvent);
    }
    function installed() {
      setPrompt(undefined);
      setInstalled(true);
    }
    if (
      matchMedia("(display-mode: standalone)").matches ||
      ("standalone" in navigator && navigator.standalone)
    )
      installed();
    window.addEventListener("beforeinstallprompt", offer);
    window.addEventListener("appinstalled", installed);
    return () => {
      window.removeEventListener("beforeinstallprompt", offer);
      window.removeEventListener("appinstalled", installed);
    };
  }, []);

  return (
    <Dialog
      open={view !== "closed"}
      onOpenChange={(open) => {
        // Escape can reach the panel before the confirmation registers its own handler.
        setView(open || view === "confirm" ? "tools" : "closed");
      }}
    >
      <DialogTrigger asChild>
        <Button variant="link" size="touch">
          <Download aria-hidden />
          {copy.title}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] grid-cols-[minmax(0,1fr)] overflow-y-auto sm:max-w-lg">
        <div className="flex items-center justify-between gap-2">
          <DialogTitle className="leading-snug">{copy.title}</DialogTitle>
          <DialogClose asChild>
            <Button variant="ghost" size="icon-touch" aria-label={copy.close}>
              <X aria-hidden />
            </Button>
          </DialogClose>
        </div>
        {installed ? (
          <p role="status">{copy.installed}</p>
        ) : prompt ? (
          <Button
            size="touch"
            onClick={() => {
              setPrompt(undefined);
              void prompt.prompt().catch(() => {});
            }}
          >
            {copy.install}
          </Button>
        ) : (
          <p>{copy.instructions}</p>
        )}
        <DialogDescription>{copy.privacy}</DialogDescription>
        <Suspense fallback={<p role="status">{copy.checking}</p>}>
          <Packs
            locale={locale}
            copy={copy}
            confirming={view === "confirm"}
            onConfirmChange={(show) => setView(show ? "confirm" : "tools")}
          />
        </Suspense>
      </DialogContent>
    </Dialog>
  );
}
