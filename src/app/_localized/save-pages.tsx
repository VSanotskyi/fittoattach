import { useEffect, useRef, useState } from "react";
import { FileArchive } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { pageArchive } from "@/lib/page-archive";
import { pdfLabels } from "./pdf-labels";
import type { Locale } from "./locales";

export function SavePages({
  files,
  locale,
}: {
  files: { name: string; blob: Blob }[];
  locale: Locale;
}) {
  const [status, setStatus] = useState<"idle" | "saving" | "failed">("idle");
  const active = useRef<AbortController | null>(null);
  const t = pdfLabels[locale];
  useEffect(() => () => active.current?.abort(), []);
  async function save() {
    const controller = new AbortController();
    active.current = controller;
    setStatus("saving");
    try {
      const zip = await pageArchive(files, controller.signal);
      if (controller.signal.aborted) return;
      const link = document.createElement("a");
      link.href = URL.createObjectURL(zip);
      link.download = "fit-to-attach.zip";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      setStatus("idle");
    } catch {
      if (!controller.signal.aborted) setStatus("failed");
    }
  }
  return (
    <>
      <Button size="touch" disabled={status === "saving"} onClick={save}>
        <FileArchive data-icon="inline-start" />
        {status === "saving" ? t.rendering : t.zip}
      </Button>
      {status === "failed" && <Alert variant="destructive">{t.zipError}</Alert>}
    </>
  );
}
