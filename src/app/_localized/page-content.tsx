import { GuideExample } from "./guide-example";
import { exportGuides } from "./export-guide";
import { backgroundCopy } from "./background-copy";
import { blurCopy } from "./blur-copy";
import { privacyCopy } from "./privacy-copy";
import { mergeCopy } from "./merge-copy";
import { compressCopy } from "./compress-copy";
import { BlurTool } from "./blur-tool";
import { PhotoExportTool } from "./photo-export-tool";
import { MergeTool } from "./merge-tool";
import { CompressTool } from "./compress-tool";
import { resizeGuide } from "./resize-guide";
import { resizeCopy } from "./resize-copy";
import { imagesCopy } from "./images-copy";
import { navigationCopy } from "./navigation-copy";
import { Button } from "@/components/ui/button";
import { CircleHelp, ArrowRight } from "lucide-react";
import { dictionaries } from "./dictionaries";
import { LanguageSuggestion } from "./language-navigation";
import { SiteHeader } from "./site-header";
import { toolCopy } from "./tool-copy";
import {
  defaultLocale,
  supportedLocales,
  localePath,
  tools,
  type Locale,
  type Tool,
} from "./locales";

import { ImagesTool } from "./images-tool";
import { PhotoTool } from "./photo-tool";

const suggestions = Object.fromEntries(
  supportedLocales
    .filter((locale) => locale !== defaultLocale)
    .map((locale) => {
      const { suggestion, dismiss } = dictionaries[locale];
      return [locale, { suggestion, dismiss }];
    }),
);

const limits: Record<Tool, number> = {
  kb100: 100_000,
  kb200: 200_000,
  compress: 500_000,
  mb1: 1_000_000,
  heic: 5_000_000,
  png: 5_000_000,
  webp: 5_000_000,
};

export function PageContent({
  locale,
  task,
}: {
  locale: Locale;
  task?:
    | Tool
    | "merge-pdf"
    | "compress-pdf"
    | "blur-photo"
    | "remove-exif"
    | "remove-background"
    | "resize-image"
    | "pdf"
    | "images-to-pdf";
}) {
  if (task === "blur-photo")
    return (
      <BlurTool
        locale={locale}
        text={dictionaries[locale].photo}
        header={<SiteHeader locale={locale} task={task} />}
        help={<HelpLink locale={locale} topic={task} />}
      />
    );
  if (task === "remove-background" || task === "remove-exif")
    return (
      <PhotoExportTool
        privacy={task === "remove-exif"}
        locale={locale}
        text={dictionaries[locale].photo}
        header={<SiteHeader locale={locale} task={task} />}
        help={
          <>
            <HelpLink locale={locale} topic={task} />
            <PhotoGuide
              locale={locale}
              task={task}
              guide={exportGuides[locale][task]}
            />
          </>
        }
      />
    );
  if (task === "merge-pdf")
    return (
      <MergeTool
        help={<HelpLink locale={locale} topic={task} />}
        locale={locale}
        text={dictionaries[locale].photo}
        header={<SiteHeader locale={locale} task={task} />}
      >
        <PdfLinks locale={locale} current={task} />
      </MergeTool>
    );
  if (task === "compress-pdf")
    return (
      <CompressTool
        locale={locale}
        text={dictionaries[locale].photo}
        header={<SiteHeader locale={locale} task={task} />}
        help={<HelpLink locale={locale} topic={task} />}
      >
        <PdfLinks locale={locale} current={task} />
      </CompressTool>
    );
  if (task === "images-to-pdf")
    return (
      <ImagesTool
        locale={locale}
        text={dictionaries[locale].photo}
        header={<SiteHeader locale={locale} task={task} />}
        help={<HelpLink locale={locale} topic={task} />}
      >
        <PdfLinks locale={locale} current={task} />
      </ImagesTool>
    );
  if (task === "resize-image") {
    const { title, description } = resizeCopy[locale];
    return (
      <PhotoTool
        header={<SiteHeader locale={locale} task={task} />}
        resizing
        pdf={false}
        text={dictionaries[locale].photo}
        locale={locale}
        intro={
          <div className="border-l-4 border-primary pl-5 sm:pl-8">
            <h1 className="max-w-2xl text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl">
              {title}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-foreground/80">
              {description}
            </p>
          </div>
        }
        help={<HelpLink locale={locale} topic={task} />}
      >
        <PhotoGuide locale={locale} task={task} guide={resizeGuide[locale]} />
      </PhotoTool>
    );
  }
  const copy = toolCopy[locale];
  const pdf = task === "pdf";
  const text = pdf ? null : task ? copy[task] : dictionaries[locale];

  return (
    <PhotoTool
      header={<SiteHeader locale={locale} task={task} />}
      pdf={pdf}
      initialLimit={task && !pdf ? limits[task] : undefined}
      text={dictionaries[locale].photo}
      locale={locale}
      intro={
        <div className="border-l-4 border-primary pl-5 sm:pl-8">
          <h1 className="max-w-2xl text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl">
            {text?.heading ?? navigationCopy[locale].pdfHeading}
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-foreground/80">
            {text?.introduction ?? navigationCopy[locale].pdfDescription}
          </p>
          {!task && locale === defaultLocale && (
            <LanguageSuggestion labels={suggestions} />
          )}
        </div>
      }
      help={<HelpLink locale={locale} topic={task ?? "home"} />}
    >
      {pdf && <PdfLinks locale={locale} current="pdf" />}
      {text && task !== "pdf" && (
        <PhotoGuide locale={locale} task={task} guide={text.guide} />
      )}
    </PhotoTool>
  );
}

function PdfLinks({
  locale,
  current,
}: {
  locale: Locale;
  current: "merge-pdf" | "compress-pdf" | "pdf" | "images-to-pdf";
}) {
  const labels = {
    pdf: navigationCopy[locale].pdfHeading,
    "images-to-pdf": imagesCopy[locale].title,
    "merge-pdf": mergeCopy[locale].menu,
    "compress-pdf": compressCopy[locale].menu,
  };
  return (
    <ul className="mt-4 grid justify-items-start">
      {(["merge-pdf", "compress-pdf", "pdf", "images-to-pdf"] as const)
        .filter((target) => target !== current)
        .map((target) => (
          <li key={target} className="min-w-0 max-w-full">
            <Button asChild variant="link" size="touch" className="max-w-full">
              <a href={localePath(locale, target)}>
                <ArrowRight data-icon="inline-start" />
                {labels[target]}
              </a>
            </Button>
          </li>
        ))}
    </ul>
  );
}

function HelpLink({
  locale,
  topic,
}: {
  locale: Locale;
  topic:
    | Tool
    | "merge-pdf"
    | "blur-photo"
    | "remove-exif"
    | "remove-background"
    | "compress-pdf"
    | "resize-image"
    | "images-to-pdf"
    | "home"
    | "pdf";
}) {
  return (
    <Button asChild variant="link" size="touch" className="mt-4 max-w-full">
      <a
        href={localePath(locale, "faq") + "#" + topic}
        target="_blank"
        rel="noopener"
      >
        <CircleHelp data-icon="inline-start" />
        {navigationCopy[locale].title}
      </a>
    </Button>
  );
}

function PhotoGuide({
  locale,
  task,
  guide,
}: {
  locale: Locale;
  task?: Tool | "resize-image" | "remove-background" | "remove-exif";
  guide: { heading: string; steps: readonly string[] };
}) {
  const labels: Record<string, string> = {
    ...Object.fromEntries(
      tools.map((key) => [key, toolCopy[locale][key].heading]),
    ),
    "remove-background": backgroundCopy[locale].title,
    "blur-photo": blurCopy[locale].title,
    "remove-exif": privacyCopy[locale].title,
    "resize-image": resizeCopy[locale].title,
    "images-to-pdf": imagesCopy[locale].title,
    pdf: navigationCopy[locale].pdfHeading,
  };
  const related =
    task === "remove-background" || task === "remove-exif"
      ? ([
          "remove-background",
          "remove-exif",
          "blur-photo",
          "resize-image",
          undefined,
        ] as const)
      : ([
          undefined,
          ...tools,
          "resize-image",
          "remove-background",
          "remove-exif",
          "blur-photo",
          "pdf",
          "images-to-pdf",
        ] as const);
  const copy = toolCopy[locale];
  return (
    <>
      <section className="mt-12 border-t pt-8">
        <h2 className="text-xl font-semibold tracking-tight">
          {guide.heading}
        </h2>
        <ol className="mt-4 list-decimal grid gap-3 pl-5 leading-relaxed text-foreground/80 marker:font-semibold marker:text-primary">
          {guide.steps.map((step) => (
            <li key={step} className="pl-2">
              {step}
            </li>
          ))}
        </ol>
        {(task === "kb200" || task === "compress") && (
          <GuideExample locale={locale} task={task} />
        )}
      </section>
      <section className="mt-10 border-t pt-6">
        <h2 className="text-xl font-semibold tracking-tight">{copy.related}</h2>
        <ul className="mt-3 divide-y divide-border/60">
          {related
            .filter((other) => other !== task)
            .map((other) => (
              <li key={other ?? "home"}>
                <a
                  className="flex min-h-11 items-center py-2 font-medium text-primary underline underline-offset-4 hover:text-secondary-foreground focus-visible:outline-2 focus-visible:outline-ring"
                  href={localePath(locale, other)}
                >
                  {!other ? dictionaries[locale].heading : labels[other]}
                </a>
              </li>
            ))}
        </ul>
      </section>
    </>
  );
}
