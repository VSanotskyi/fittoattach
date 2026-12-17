import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import type {
  OfflineCommand,
  OfflineStatus,
} from "../../../scripts/offline-worker";
import { Choice } from "./choice";
import { ConfirmReplacement } from "./confirm-replacement";
import { formatSize } from "./format-size";
import { locales, type Locale } from "./locales";
import { requestOffline } from "./offline-client";
import type { OfflineCopy } from "./offline-copy";

export default function OfflinePacks({
  locale,
  copy,
  confirming,
  onConfirmChange,
}: {
  locale: Locale;
  copy: OfflineCopy;
  confirming: boolean;
  onConfirmChange: (show: boolean) => void;
}) {
  const [language, setLanguage] = useState(locale);
  const [status, setStatus] = useState<OfflineStatus>();
  const [pending, setPending] = useState<OfflineCommand>();
  const [progress, setProgress] = useState(0);
  const [failed, setFailed] = useState(false);
  const [online, setOnline] = useState(navigator.onLine);
  const opener = useRef<HTMLButtonElement>(null);
  const current = useRef<AbortController | null>(null);
  const supported = "serviceWorker" in navigator && "caches" in window;

  async function run(command: OfflineCommand) {
    if (current.current) return;
    const controller = new AbortController();
    current.current = controller;
    setFailed(false);
    setPending(command);
    setProgress(0);
    try {
      const result = await requestOffline(
        command,
        controller.signal,
        (value) => {
          if (current.current === controller) setProgress(value);
        },
      );
      if (current.current !== controller) return;
      if (result.status) setStatus(result.status);
      if (result.failed && !controller.signal.aborted) setFailed(true);
    } catch {
      if (current.current === controller && !controller.signal.aborted)
        setFailed(true);
    } finally {
      if (current.current === controller) {
        current.current = null;
        setPending(undefined);
      }
    }
  }

  useEffect(() => {
    if (!supported) return;
    const update = () => setOnline(navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    void run({ locale, action: "status" });
    return () => {
      current.current?.abort();
      current.current = null;
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, [locale, supported]);

  if (!supported) return <p role="status">{copy.unsupported}</p>;

  function row(pack: string, label: string) {
    if (!status) return null;
    const bytes = status.remaining[pack];
    const requiresCore = pack !== locale && status.remaining[locale] > 0;
    return (
      <div
        role="group"
        aria-label={label}
        className="flex flex-wrap items-center justify-between gap-2"
      >
        <div>
          <p className="font-medium">{label}</p>
          {bytes === 0 && !requiresCore ? (
            <p role="status" className="flex items-center gap-1 text-primary">
              <Check aria-hidden className="size-4" />
              {copy.ready}
            </p>
          ) : bytes > 0 ? (
            <p className="whitespace-nowrap text-muted-foreground">
              {formatSize(bytes, locale)}
            </p>
          ) : null}
        </div>
        {pending?.pack === pack ? (
          <Button
            variant="outline"
            size="touch"
            onClick={() => current.current?.abort()}
          >
            <span role="status">{progress}%</span>
            {copy.cancel}
          </Button>
        ) : bytes > 0 ? (
          <Button
            variant={pack === locale ? "default" : "outline"}
            size="touch"
            disabled={!!pending || !online || requiresCore}
            onClick={() => run({ action: "save", locale, pack })}
          >
            {copy.download}
          </Button>
        ) : null}
      </div>
    );
  }

  return (
    <>
      {!online && <p role="status">{copy.offline}</p>}
      {pending?.action === "status" && <p role="status">{copy.checking}</p>}
      {failed && (
        <div role="alert">
          <p>{copy.failed}</p>
          {!status && (
            <Button
              size="touch"
              variant="outline"
              onClick={() => run({ action: "status", locale })}
            >
              {copy.retry}
            </Button>
          )}
        </div>
      )}
      {status && (
        <>
          {row(locale, copy.core + " - " + locales[locale])}
          <div className="grid gap-3 border-t pt-4">
            <h3 className="font-semibold">{copy.extras}</h3>
            {row("background", copy.background)}
            <div className="grid gap-2 border-t pt-3">
              {pending?.pack?.startsWith("ocr-") ? (
                <p>{locales[language]}</p>
              ) : (
                <Choice
                  label={copy.language}
                  value={language}
                  change={setLanguage}
                  options={locales}
                />
              )}
              {row(
                "ocr-" + language,
                copy.ocr + (language === "uk" ? " (UK + EN)" : ""),
              )}
            </div>
          </div>
          {status.saved && (
            <Button
              size="touch"
              ref={opener}
              variant="ghost"
              disabled={!!pending}
              onClick={() => onConfirmChange(true)}
            >
              {copy.remove}
            </Button>
          )}
          <ConfirmReplacement
            open={confirming}
            opener={opener}
            title={copy.confirm}
            confirm={copy.remove}
            cancel={copy.cancel}
            dismiss={() => onConfirmChange(false)}
            accept={() => run({ action: "clear", locale })}
          />
        </>
      )}
    </>
  );
}
