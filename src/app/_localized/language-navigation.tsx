"use client";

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
      <WorkspaceLink
        href={localePath(locale)}
        hrefLang={locale}
        className="font-semibold text-teal-800 underline underline-offset-4"
        onClick={dismiss}
      >
        {text.suggestion}
      </WorkspaceLink>
      <button
        type="button"
        className="cursor-pointer text-stone-700 underline underline-offset-4"
        onClick={dismiss}
      >
        {text.dismiss}
      </button>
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
        <summary
          ref={summaryRef}
          className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 rounded-xl border border-teal-900/15 bg-white px-2 text-sm font-semibold text-teal-950 hover:bg-teal-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:gap-2 sm:px-3 [&::-webkit-details-marker]:hidden"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.35"
            className="size-4 shrink-0 text-teal-700"
          >
            <circle cx="10" cy="10" r="7.35" />
            <ellipse cx="10" cy="10" rx="3.2" ry="7.35" />
            <path d="M2.8 10h14.4" />
          </svg>
          <span>{locales[locale]}</span>
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            className="size-3 shrink-0 group-open:rotate-180"
          >
            <path
              d="m4 6 4 4 4-4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </summary>
        <ul className="absolute top-full right-0 mt-2 max-h-[calc(100svh-5rem)] w-44 overflow-y-auto rounded-xl border border-teal-900/15 bg-white p-1.5 shadow-lg">
          {supportedLocales.map((language) => (
            <li key={language}>
              <WorkspaceLink
                href={localePath(language, task)}
                hrefLang={language}
                lang={language}
                aria-current={locale === language ? "page" : undefined}
                className="flex min-h-11 items-center justify-between gap-2 rounded-lg px-3 text-sm text-teal-950 hover:bg-teal-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-teal-700 aria-[current=page]:bg-teal-50 aria-[current=page]:font-semibold"
                onClick={saveLanguageChoice}
              >
                {locales[language]}
                {locale === language && (
                  <span aria-hidden="true" className="text-teal-700">
                    ✓
                  </span>
                )}
              </WorkspaceLink>
            </li>
          ))}
        </ul>
      </details>
    </nav>
  );
}
