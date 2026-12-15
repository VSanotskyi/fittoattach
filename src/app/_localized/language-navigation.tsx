"use client";

import { Button } from "@/components/ui/button";
import { Check, ChevronDown, Globe } from "lucide-react";
import { WorkspaceLink } from "./workspace-link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  defaultLocale,
  isLocale,
  localePath,
  locales,
  supportedLocales,
  type Locale,
  type Destination,
} from "./locales";

const preferenceKey = "fit-to-attach:language-prompt-handled";

type SuggestionLabels = Partial<
  Record<Locale, { suggestion: string; dismiss: string }>
>;

function saveLanguageChoice() {
  try {
    localStorage.setItem(preferenceKey, "1");
  } catch {
    // Navigation and dismissal still work when storage is blocked.
  }
}

function getSuggestedLocale() {
  try {
    if (localStorage.getItem(preferenceKey)) return null;
  } catch {
    // The browser language is still available without storage.
  }

  const language = navigator.language.toLowerCase().split("-")[0];
  return isLocale(language) && language !== defaultLocale ? language : null;
}

const subscribe = () => () => {};
const getServerSuggestion = () => null;

export function LanguageSuggestion({ labels }: { labels: SuggestionLabels }) {
  const [dismissed, setDismissed] = useState(false);
  function dismiss() {
    saveLanguageChoice();
    setDismissed(true);
  }

  const locale = useSyncExternalStore(
    subscribe,
    getSuggestedLocale,
    getServerSuggestion,
  );
  const text = locale ? labels[locale] : undefined;

  if (dismissed || !locale || !text) return null;

  return (
    <div
      lang={locale}
      className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm"
    >
      <Button asChild variant="link" size="touch">
        <WorkspaceLink
          href={localePath(locale)}
          hrefLang={locale}
          onClick={dismiss}
        >
          {text.suggestion}
        </WorkspaceLink>
      </Button>
      <Button variant="ghost" size="touch" type="button" onClick={dismiss}>
        {text.dismiss}
      </Button>
    </div>
  );
}

export function LanguageNavigation({
  locale,
  label,
  task,
}: {
  locale: Locale;
  label: string;
  task?: Destination;
}) {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const summaryRef = useRef<HTMLElement>(null);

  useEffect(() => {
    function closeOnOutsidePointer(event: PointerEvent) {
      const details = detailsRef.current;
      if (
        details?.open &&
        event.target instanceof Node &&
        !details.contains(event.target)
      ) {
        details.open = false;
      }
    }

    document.addEventListener("pointerdown", closeOnOutsidePointer);
    return () =>
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
  }, []);

  return (
    <nav aria-label={label} className="shrink-0">
      <details
        ref={detailsRef}
        data-slot="language-menu"
        className="group relative"
        onKeyDown={(event) => {
          if (event.key === "Escape" && event.currentTarget.open) {
            event.preventDefault();
            event.currentTarget.open = false;
            summaryRef.current?.focus();
          }
        }}
        onBlur={(event) => {
          if (
            event.relatedTarget &&
            !event.currentTarget.contains(event.relatedTarget)
          ) {
            event.currentTarget.open = false;
          }
        }}
      >
        <Button asChild size="touch" variant="outline">
          <summary
            ref={summaryRef}
            className="list-none [&::-webkit-details-marker]:hidden"
          >
            <Globe aria-hidden="true" />
            <span className="max-[440px]:sr-only">{locales[locale]}</span>
            <ChevronDown
              aria-hidden="true"
              className="group-open:rotate-180 motion-safe:transition-transform"
            />
          </summary>
        </Button>
        <ul className="absolute top-full right-0 mt-2 max-h-[calc(100svh-5rem)] w-44 overflow-y-auto rounded-xl border border-border bg-popover p-1.5 shadow-lg">
          {supportedLocales.map((language) => (
            <li key={language}>
              <Button
                asChild
                size="touch"
                variant={locale === language ? "secondary" : "ghost"}
                className="w-full justify-between"
              >
                <WorkspaceLink
                  href={localePath(language, task)}
                  hrefLang={language}
                  lang={language}
                  aria-current={locale === language ? "page" : undefined}
                  onClick={saveLanguageChoice}
                >
                  {locales[language]}
                  {locale === language && <Check aria-hidden="true" />}
                </WorkspaceLink>
              </Button>
            </li>
          ))}
        </ul>
      </details>
    </nav>
  );
}
