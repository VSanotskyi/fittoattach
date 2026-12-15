"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, List } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Locale } from "./locales";

const labels: Record<Locale, string> = {
  en: "On this page",
  de: "Auf dieser Seite",
  fr: "Sur cette page",
  it: "In questa pagina",
  es: "En esta página",
  uk: "Зміст",
};

type Topic = { id: string; topic: string };

export function FaqContents({
  locale,
  topics,
}: {
  locale: Locale;
  topics: Topic[];
}) {
  const [current, setCurrent] = useState(topics[0].id);
  const [expanded, setExpanded] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const sections = topics.map(({ id }) => document.getElementById(id)!);
    function update() {
      // The final section may be shorter than the remaining viewport.
      const atEnd =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 1;
      const active = atEnd
        ? sections.at(-1)
        : sections.findLast(
            (section) =>
              section.getBoundingClientRect().top <= window.innerHeight * 0.2,
          );
      setCurrent(active?.id ?? topics[0].id);
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [topics]);

  useEffect(() => {
    const menu = list.current;
    const link = menu?.querySelector<HTMLElement>('[aria-current="location"]');
    if (!menu || !link || !menu.clientHeight) return;
    // Scroll only the contents list, never the document.
    const rect = link.getBoundingClientRect(),
      box = menu.getBoundingClientRect();
    if (rect.top < box.top) menu.scrollTop += rect.top - box.top;
    else if (rect.bottom > box.bottom)
      menu.scrollTop += rect.bottom - box.bottom;
  }, [current, expanded]);

  return (
    <nav
      aria-label={labels[locale]}
      className="my-6 lg:sticky lg:top-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:my-0 lg:border-l lg:border-border lg:pl-4"
      onKeyDown={(event) => {
        if (expanded && event.key === "Escape") {
          setExpanded(false);
          toggle.current?.focus();
        }
      }}
    >
      <div className="mb-3 hidden items-center gap-2 px-2 text-sm font-semibold lg:flex [@media(scripting:none)]:flex">
        <List className="size-4" aria-hidden />
        {labels[locale]}
      </div>
      <Button
        ref={toggle}
        size="touch"
        variant="outline"
        className="w-full justify-between lg:hidden [@media(scripting:none)]:hidden"
        aria-expanded={expanded}
        aria-controls="faq-topics"
        onClick={() => setExpanded(!expanded)}
      >
        <List data-icon="inline-start" />
        <span className="mr-auto">{labels[locale]}</span>
        <ChevronDown
          className={expanded ? "rotate-180" : ""}
          data-icon="inline-end"
        />
      </Button>
      <ul
        ref={list}
        id="faq-topics"
        data-expanded={expanded}
        className="mt-2 hidden grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-1 lg:overflow-y-auto lg:overscroll-contain p-1 data-[expanded=true]:grid lg:mt-0 lg:grid lg:max-h-[calc(100dvh-6rem)] [@media(scripting:none)]:grid"
      >
        {topics.map(({ id, topic }) => (
          <li key={id}>
            <Button
              asChild
              variant={current === id ? "secondary" : "ghost"}
              size="touch"
              className="h-full w-full justify-start text-left"
            >
              <a
                href={"#" + id}
                aria-current={current === id ? "location" : undefined}
                onClick={(event) => {
                  if (
                    event.ctrlKey ||
                    event.metaKey ||
                    event.shiftKey ||
                    event.altKey
                  )
                    return;
                  setExpanded(false);
                }}
              >
                {topic}
              </a>
            </Button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
