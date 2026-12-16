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
  Files,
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
import { localePath, type Locale, type Destination } from "./locales";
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
  const pdf = task === "pdf";
  const create = task === "images-to-pdf";
  const resize = task === "resize-image";
  const compress = task === "compress-pdf";
  const merge = task === "merge-pdf";
  const blur = task === "blur-photo";
  const watermark = task === "watermark-photo";
  const privacy = task === "remove-exif";
  const background = task === "remove-background";
  const photos =
    !blur &&
    !watermark &&
    !privacy &&
    !background &&
    !merge &&
    !compress &&
    !resize &&
    !create &&
    !pdf &&
    !faq;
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
              <SidebarMenuButton isActive={photos}>
                <WorkspaceLink
                  href={localePath(locale)}
                  title={copy.photos}
                  aria-current={
                    photos ? (task ? "location" : "page") : undefined
                  }
                >
                  <Images data-icon="inline-start" />
                  <span>{copy.photos}</span>
                </WorkspaceLink>
              </SidebarMenuButton>
              <SidebarMenuButton isActive={resize}>
                <WorkspaceLink
                  href={localePath(locale, "resize-image")}
                  title={resizeCopy[locale].menu}
                  aria-current={resize ? "page" : undefined}
                >
                  <Scaling data-icon="inline-start" />
                  <span>{resizeCopy[locale].menu}</span>
                </WorkspaceLink>
              </SidebarMenuButton>
              <SidebarMenuButton isActive={background}>
                <WorkspaceLink
                  href={localePath(locale, "remove-background")}
                  title={backgroundCopy[locale].menu}
                  aria-current={background ? "page" : undefined}
                >
                  <Scissors data-icon="inline-start" />
                  <span>{backgroundCopy[locale].menu}</span>
                </WorkspaceLink>
              </SidebarMenuButton>
              <SidebarMenuButton isActive={privacy}>
                <WorkspaceLink
                  href={localePath(locale, "remove-exif")}
                  title={copy.metadata}
                  aria-current={privacy ? "page" : undefined}
                >
                  <ShieldCheck data-icon="inline-start" />
                  <span>{copy.metadata}</span>
                </WorkspaceLink>
              </SidebarMenuButton>
              <SidebarMenuButton isActive={blur}>
                <WorkspaceLink
                  href={localePath(locale, "blur-photo")}
                  title={blurCopy[locale].menu}
                  aria-current={blur ? "page" : undefined}
                >
                  <Blend data-icon="inline-start" />
                  <span>{blurCopy[locale].menu}</span>
                </WorkspaceLink>
              </SidebarMenuButton>
              <SidebarMenuButton isActive={watermark}>
                <WorkspaceLink
                  href={localePath(locale, "watermark-photo")}
                  title={watermarkCopy[locale].menu}
                  aria-current={watermark ? "page" : undefined}
                >
                  <Stamp data-icon="inline-start" />
                  <span>{watermarkCopy[locale].menu}</span>
                </WorkspaceLink>
              </SidebarMenuButton>
              <SidebarMenuButton isActive={pdf}>
                <WorkspaceLink
                  href={localePath(locale, "pdf")}
                  title={copy.pdfImages}
                  aria-current={pdf ? "page" : undefined}
                >
                  <FileText data-icon="inline-start" />
                  <span>{copy.pdfImages}</span>
                </WorkspaceLink>
              </SidebarMenuButton>
              <SidebarMenuButton isActive={create}>
                <WorkspaceLink
                  href={localePath(locale, "images-to-pdf")}
                  title={imagesCopy[locale].menu}
                  aria-current={create ? "page" : undefined}
                >
                  <FilePlus2 data-icon="inline-start" />
                  <span>{imagesCopy[locale].menu}</span>
                </WorkspaceLink>
              </SidebarMenuButton>
              <SidebarMenuButton isActive={compress}>
                <WorkspaceLink
                  href={localePath(locale, "compress-pdf")}
                  title={compressCopy[locale].menu}
                  aria-current={compress ? "page" : undefined}
                >
                  <FileDown data-icon="inline-start" />
                  <span>{compressCopy[locale].menu}</span>
                </WorkspaceLink>
              </SidebarMenuButton>
              <SidebarMenuButton isActive={merge}>
                <WorkspaceLink
                  href={localePath(locale, "merge-pdf")}
                  title={mergeCopy[locale].menu}
                  aria-current={merge ? "page" : undefined}
                >
                  <Files data-icon="inline-start" />
                  <span>{mergeCopy[locale].menu}</span>
                </WorkspaceLink>
              </SidebarMenuButton>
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
