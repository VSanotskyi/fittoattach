import { socialCard } from "./metadata";
import { siteSeo } from "./seo";
import { mergeGuide } from "./merge-guide";
import { toolSteps } from "./tool-steps";
import { GuideExample } from "./guide-example";
import { exportGuides } from "./export-guide";
import { backgroundCopy } from "./background-copy";
import { blurCopy } from "./blur-copy";
import { watermarkCopy } from "./watermark-copy";
import { privacyCopy } from "./privacy-copy";
import { mergeCopy } from "./merge-copy";
import { compressCopy } from "./compress-copy";
import { BlurTool } from "./blur-tool";
import { WatermarkTool } from "./watermark-tool";
import { PhotoExportTool } from "./photo-export-tool";
import { MergeTool } from "./merge-tool";
import { CompressTool } from "./compress-tool";
import { resizeGuide } from "./resize-guide";
import { resizeCopy } from "./resize-copy";
import { imagesCopy } from "./images-copy";
import { navigationCopy } from "./navigation-copy";
import { Button } from "@/components/ui/button";
import { CircleHelp, ArrowUpRight, ArrowRight } from "lucide-react";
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
  type Destination,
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

type Task = Exclude<Destination, "faq">;
type PageProps = { locale: Locale; task?: Task };

export function PageContent({ locale, task }: PageProps) {
  const { indexable, languages } = siteSeo(task);
  const tool = <ToolContent locale={locale} task={task} />;
  if (!indexable || !languages) return tool;

  const { heading, description } = socialCard(locale, task);
  const application = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: heading,
    description,
    url: languages[locale],
    inLanguage: locale,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    isAccessibleForFree: true,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(application).replace(/</g, "\\u003c"),
        }}
      />
      {tool}
    </>
  );
}

function ToolContent({ locale, task }: PageProps) {
  const common = {
    locale,
    text: dictionaries[locale].photo,
    header: <SiteHeader locale={locale} task={task} />,
    help: <HelpLink locale={locale} task={task} />,
  };
  const guide = <ToolGuide locale={locale} task={task} />;
  if (task === "watermark-photo")
    return <WatermarkTool {...common}>{guide}</WatermarkTool>;
  if (task === "blur-photo") return <BlurTool {...common}>{guide}</BlurTool>;
  if (task === "remove-background" || task === "remove-exif")
    return (
      <PhotoExportTool {...common} privacy={task === "remove-exif"}>
        {guide}
      </PhotoExportTool>
    );
  if (task === "merge-pdf") return <MergeTool {...common}>{guide}</MergeTool>;
  if (task === "compress-pdf")
    return <CompressTool {...common}>{guide}</CompressTool>;
  if (task === "images-to-pdf")
    return <ImagesTool {...common}>{guide}</ImagesTool>;
  if (task === "resize-image") {
    const { title, description } = resizeCopy[locale];
    return (
      <PhotoTool
        {...common}
        resizing
        pdf={false}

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
      >
        {guide}
      </PhotoTool>
    );
  }
  const copy = toolCopy[locale];
  const pdf = task === "pdf";
  const text = pdf ? null : task ? copy[task] : dictionaries[locale];

  return (
    <PhotoTool
      {...common}
      pdf={pdf}
      initialLimit={task && !pdf ? limits[task] : undefined}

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
    >
      {guide}
    </PhotoTool>
  );
}

const allQuestions = {
  en: "View all questions",
  uk: "Усі запитання",
  es: "Ver todas las preguntas",
  it: "Tutte le domande",
  de: "Alle Fragen ansehen",
  fr: "Voir toutes les questions",
} satisfies Record<Locale, string>;

function HelpLink({ locale, task, full }: PageProps & { full?: boolean }) {
  return (
    <Button asChild variant="link" size="touch" className="mt-4 max-w-full">
      <a
        href={localePath(locale, "faq") + "#" + (task ?? "home")}
        target="_blank"
        rel="noopener"
      >
        <CircleHelp data-icon="inline-start" />
        {full ? allQuestions[locale] : navigationCopy[locale].title}
        <ArrowUpRight data-icon="inline-end" />
      </a>
    </Button>
  );
}

function guidance(
  locale: Locale,
  task?: Task,
): readonly [
  { heading: string; steps: readonly string[] },
  { question: string; answer: string },
] {
  const home = dictionaries[locale].guide;
  const steps = toolSteps[locale];
  switch (task) {
    case "watermark-photo":
      return [watermarkCopy[locale], watermarkCopy[locale]];
    case "blur-photo":
      return [
        steps[task],
        {
          question: blurCopy[locale].question,
          answer: blurCopy[locale].warning,
        },
      ];
    case "remove-background":
      return [exportGuides[locale][task], backgroundCopy[locale]];
    case "remove-exif":
      return [exportGuides[locale][task], privacyCopy[locale]];
    case "resize-image":
      return [resizeGuide[locale], resizeGuide[locale].questions[0]];
    case "pdf":
      return [steps[task], navigationCopy[locale].formatChoice];
    case "merge-pdf":
      return [steps[task], mergeGuide[locale].questions[1]];
    case "compress-pdf":
      return [steps[task], compressCopy[locale].savings];
    case "images-to-pdf":
      return [steps[task], imagesCopy[locale]];
    default: {
      const guide = task ? toolCopy[locale][task].guide : home;
      // The measured examples already explain strict 200 KB and pixel dimensions.
      const question =
        task === "kb200"
          ? home.questions[2]
          : task === "compress"
            ? guide.questions[1]
            : guide.questions[0];
      return [guide, question];
    }
  }
}

function relatedTasks(task?: Task): (Task | undefined)[] {
  switch (task) {
    case "merge-pdf":
    case "compress-pdf":
    case "images-to-pdf":
    case "pdf":
      return (
        ["pdf", "images-to-pdf", "compress-pdf", "merge-pdf"] as const
      ).filter((item) => item !== task);
    case "remove-exif":
    case "remove-background":
    case "watermark-photo":
    case "blur-photo":
      return (
        [
          "blur-photo",
          "watermark-photo",
          "remove-exif",
          "remove-background",
          "resize-image",
          undefined,
        ] as const
      ).filter((item) => item !== task);
    case "heic":
    case "png":
    case "webp":
      return (
        ["heic", "png", "webp", "resize-image", undefined] as const
      ).filter((item) => item !== task);
    default:
      return (
        [
          "kb100",
          "kb200",
          "compress",
          "mb1",
          undefined,
          "resize-image",
        ] as const
      ).filter((item) => item !== task);
  }
}

function ToolGuide({ locale, task }: PageProps) {
  const [guide, faq] = guidance(locale, task);
  const labels: Record<string, string> = {
    ...Object.fromEntries(
      tools.map((key) => [key, toolCopy[locale][key].heading]),
    ),
    "remove-background": backgroundCopy[locale].title,
    "blur-photo": blurCopy[locale].title,
    "watermark-photo": watermarkCopy[locale].title,
    "remove-exif": privacyCopy[locale].title,
    "resize-image": resizeCopy[locale].title,
    "images-to-pdf": imagesCopy[locale].title,
    "merge-pdf": mergeCopy[locale].menu,
    "compress-pdf": compressCopy[locale].menu,
    pdf: navigationCopy[locale].pdfHeading,
  };
  const copy = toolCopy[locale];
  return (
    <>
      <section data-guide="" className="mt-12 border-t pt-8">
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
      <section data-related="" className="mt-10 border-t pt-6">
        <h2 className="text-xl font-semibold tracking-tight">{copy.related}</h2>
        <ul className="mt-3 grid gap-x-4 gap-y-1 sm:grid-cols-2">
          {relatedTasks(task).map((other) => (
            <li key={other ?? "home"}>
              <Button
                asChild
                variant="link"
                size="touch"
                className="justify-start"
              >
                <a href={localePath(locale, other)}>
                  <ArrowRight data-icon="inline-start" />
                  {other ? labels[other] : dictionaries[locale].heading}
                </a>
              </Button>
            </li>
          ))}
        </ul>
      </section>
      <section data-question="" className="mt-10 border-t pt-6">
        <h2 className="text-xl font-semibold tracking-tight">
          {navigationCopy[locale].title}
        </h2>
        <h3 className="mt-4 font-semibold">{faq.question}</h3>
        <p className="mt-2 leading-relaxed text-foreground/80">{faq.answer}</p>
        <HelpLink full locale={locale} task={task} />
      </section>
    </>
  );
}
