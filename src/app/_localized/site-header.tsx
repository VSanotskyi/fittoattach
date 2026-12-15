import { imagesCopy } from "./images-copy";
import { WorkspaceLink } from "./workspace-link";
import { Button } from "@/components/ui/button";
import { Images, FilePlus2, FileText, CircleHelp } from "lucide-react";
import { navigationCopy } from "./navigation-copy";
import { dictionaries } from "./dictionaries";
import { LanguageNavigation } from "./language-navigation";
import { localePath, type Locale, type Destination } from "./locales";
import { siteName } from "./seo";

export function SiteHeader({
  locale,
  task,
}: {
  locale: Locale;
  task?: Destination;
}) {
  const copy = navigationCopy[locale];
  const faq = task === "faq";
  const pdf = task === "pdf";
  const create = task === "images-to-pdf";
  const photos = !create && !pdf && !faq;
  return (
    <header className="relative z-10 border-b border-border/60 bg-background">
      <div className="mx-auto flex min-h-16 max-w-5xl flex-wrap items-center justify-between gap-2 px-3 pt-2 sm:gap-5 sm:px-8 sm:pt-0">
        <WorkspaceLink
          href={localePath(locale)}
          className="inline-flex min-h-11 min-w-0 items-center gap-2 rounded-md font-semibold tracking-tight text-secondary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:text-lg"
        >
          <span
            aria-hidden="true"
            className="size-7 shrink-0 bg-[url('/brand.svg')] bg-contain bg-no-repeat sm:size-8"
          />
          <span className="whitespace-nowrap">{siteName}</span>
        </WorkspaceLink>
        <nav
          aria-label={copy.menu}
          className="order-last grid w-full grid-cols-2 sm:flex items-center justify-center gap-1 pb-2 sm:order-none sm:w-auto sm:pb-0"
        >
          <Button variant={photos ? "secondary" : "ghost"} size="touch" asChild>
            <WorkspaceLink
              href={localePath(locale)}
              aria-current={photos ? (task ? "location" : "page") : undefined}
            >
              <Images data-icon="inline-start" />
              {copy.photos}
            </WorkspaceLink>
          </Button>
          <Button variant={pdf ? "secondary" : "ghost"} size="touch" asChild>
            <WorkspaceLink
              href={localePath(locale, "pdf")}
              aria-current={pdf ? "page" : undefined}
            >
              <FileText data-icon="inline-start" />
              PDF
            </WorkspaceLink>
          </Button>
          <Button variant={create ? "secondary" : "ghost"} size="touch" asChild>
            <WorkspaceLink
              href={localePath(locale, "images-to-pdf")}
              aria-current={create ? "page" : undefined}
            >
              <FilePlus2 data-icon="inline-start" />
              {imagesCopy[locale].menu}
            </WorkspaceLink>
          </Button>
          <Button variant={faq ? "secondary" : "ghost"} size="touch" asChild>
            <a
              href={localePath(locale, "faq")}
              aria-current={faq ? "page" : undefined}
              target={faq ? undefined : "_blank"}
              rel="noopener"
            >
              <CircleHelp data-icon="inline-start" />
              {copy.faq}
            </a>
          </Button>
        </nav>
        <LanguageNavigation
          locale={locale}
          task={task}
          label={dictionaries[locale].languageNavigation}
        />
      </div>
    </header>
  );
}
