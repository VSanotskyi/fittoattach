import { ocrCopy } from "./ocr-copy";
import { idPhotoCopy } from "./id-photo-copy";
import { organizeCopy } from "./organize-copy";
import { pdfActions } from "./pdf-actions-copy";
import { mergeCopy } from "./merge-copy";
import { compressCopy } from "./compress-copy";
import {
  Sidebar,
  SidebarProvider,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import { blurCopy } from "./blur-copy";
import { watermarkCopy } from "./watermark-copy";

import { backgroundCopy } from "./background-copy";
import { resizeCopy } from "./resize-copy";
import { imagesCopy } from "./images-copy";
import { WorkspaceLink } from "./workspace-link";

import {
  ScanText,
  ContactRound,
  Files,
  ListOrdered,
  Split,
  PenLine,
  FileDown,
  Blend,
  Stamp,
  ShieldCheck,
  Scissors,
  Scaling,
  Images,
  FilePlus2,
  FileText,
  CircleHelp,
} from "lucide-react";
import { navigationCopy } from "./navigation-copy";
import { dictionaries } from "./dictionaries";
import { LanguageNavigation } from "./language-navigation";
import {
  isPhotoTool,
  localePath,
  type Locale,
  type Destination,
} from "./locales";
import { ThemePicker } from "./theme-picker";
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
  const current = task && !isPhotoTool(task) ? task : undefined;
  const entries = [
    [undefined, copy.photos, Images],
    ["resize-image", resizeCopy[locale].menu, Scaling],
    ["id-photo", idPhotoCopy[locale].menu, ContactRound],
    ["remove-background", backgroundCopy[locale].menu, Scissors],
    ["remove-exif", copy.metadata, ShieldCheck],
    ["blur-photo", blurCopy[locale].menu, Blend],
    ["watermark-photo", watermarkCopy[locale].menu, Stamp],
    ["ocr", ocrCopy[locale].menu, ScanText],
    ["pdf", copy.pdfImages, FileText],
    ["images-to-pdf", imagesCopy[locale].menu, FilePlus2],
    ["compress-pdf", compressCopy[locale].menu, FileDown],
    ["merge-pdf", mergeCopy[locale].menu, Files],
    ["organize-pdf", organizeCopy[locale].menu, ListOrdered],
    ["split-pdf", pdfActions[locale]["split-pdf"].menu, Split],
    ["sign-pdf", pdfActions[locale]["sign-pdf"].menu, PenLine],
  ] as const;
  return (
    <SidebarProvider>
      <header className="relative z-10 border-b border-border/60 bg-background">
        <div className="flex min-h-16 items-center gap-2 px-3 sm:gap-4 sm:px-8">
          <Sidebar
            title={copy.menu}
            close={copy.closeMenu}
            collapse={copy.collapse}
            expand={copy.expand}
          >
            <nav aria-label={copy.menu} className="flex flex-col gap-1">
              {entries.map(([destination, label, Icon]) => {
                const active = current === destination;
                return (
                  <SidebarMenuButton
                    key={destination ?? "home"}
                    isActive={active}
                  >
                    <WorkspaceLink
                      href={localePath(locale, destination)}
                      title={label}
                      aria-current={
                        active
                          ? task === destination
                            ? "page"
                            : "location"
                          : undefined
                      }
                    >
                      <Icon data-icon="inline-start" />
                      <span>{label}</span>
                    </WorkspaceLink>
                  </SidebarMenuButton>
                );
              })}
              <SidebarMenuButton isActive={faq}>
                <a
                  href={localePath(locale, "faq")}
                  title={copy.faq}
                  aria-current={faq ? "page" : undefined}
                  target={faq ? undefined : "_blank"}
                  rel="noopener"
                >
                  <CircleHelp data-icon="inline-start" />
                  <span>{copy.faq}</span>
                </a>
              </SidebarMenuButton>
            </nav>
          </Sidebar>
          <WorkspaceLink
            href={localePath(locale)}
            className="mr-auto inline-flex min-h-11 min-w-0 items-center gap-2 rounded-md font-semibold tracking-tight text-secondary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:text-lg"
          >
            <span
              aria-hidden="true"
              className="size-7 shrink-0 bg-[url('/brand.svg')] bg-contain bg-no-repeat sm:size-8"
            />
            <span className="whitespace-nowrap max-[370px]:sr-only">
              {siteName}
            </span>
          </WorkspaceLink>
          <ThemePicker locale={locale} />
          <LanguageNavigation
            locale={locale}
            task={task}
            label={dictionaries[locale].languageNavigation}
          />
        </div>
      </header>
    </SidebarProvider>
  );
}
