import { ocrCopy } from "./ocr-copy";
import { idPhotoCopy } from "./id-photo-copy";
import { organizeCopy } from "./organize-copy";
import { pdfActions } from "./pdf-actions-copy";
import type { ReactNode } from "react";
import { socialCard } from "./metadata";
import { siteSeo } from "./seo";
import { mergeGuide } from "./merge-guide";
import { toolSteps } from "./tool-steps";
import { pdfExamples } from "./pdf-examples";
import { GuideExample } from "./guide-example";
import { exportGuides } from "./export-guide";
import { backgroundCopy } from "./background-copy";
import { blurCopy } from "./blur-copy";
import { watermarkCopy } from "./watermark-copy";
import { privacyCopy } from "./privacy-copy";
import { mergeCopy } from "./merge-copy";
import { compressCopy } from "./compress-copy";
import { resizeGuide } from "./resize-guide";
import { resizeCopy } from "./resize-copy";
import { imagesCopy } from "./images-copy";
import { navigationCopy } from "./navigation-copy";
import { Button } from "@/components/ui/button";
import { CircleHelp, ArrowUpRight, ArrowRight } from "lucide-react";
import { dictionaries } from "./dictionaries";
import { SiteHeader } from "./site-header";
import { toolCopy } from "./tool-copy";
import { localePath, tools, type Locale, type Destination } from "./locales";

type Task = Exclude<Destination, "faq">;
type PageProps = { locale: Locale; task?: Task };

type EditorProps = {
  locale: Locale;
  text: (typeof dictionaries)[Locale]["photo"];
  header: ReactNode;
  help: ReactNode;
  children: ReactNode;
};
export function ToolLayout({
  locale,
  task,
  children,
}: PageProps & { children: (props: EditorProps) => ReactNode }) {
  const { origin, indexable, languages } = siteSeo(task);
  const tool = children({
    locale,
    text: dictionaries[locale].photo,
    header: <SiteHeader locale={locale} task={task} />,
    help: <HelpLink locale={locale} task={task} />,
    children: <ToolGuide locale={locale} task={task} />,
  });
  if (!indexable || !languages) return tool;

  const { heading, description, image } = socialCard(locale, task);
  const application = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "@id": languages[locale] + "#app",
    isPartOf: { "@id": origin + "/#website" },
    image: origin + "/social/" + image,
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
    case "ocr":
      return [ocrCopy[locale], ocrCopy[locale]];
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
    case "id-photo":
      return [idPhotoCopy[locale], idPhotoCopy[locale]];
    case "resize-image":
      return [resizeGuide[locale], resizeGuide[locale].questions[0]];
    case "pdf":
      return [steps[task], navigationCopy[locale].formatChoice];
    case "split-pdf":
    case "sign-pdf":
      return [pdfActions[locale][task], pdfActions[locale][task]];
    case "organize-pdf":
      return [organizeCopy[locale], organizeCopy[locale]];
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
    case "ocr":
      return [
        "pdf",
        "split-pdf",
        "organize-pdf",
        "compress-pdf",
        "images-to-pdf",
      ];
    case "pdf":
      return [
        "ocr",
        "images-to-pdf",
        "organize-pdf",
        "compress-pdf",
        "split-pdf",
      ];
    case "split-pdf":
    case "sign-pdf":
    case "merge-pdf":
    case "organize-pdf":
    case "compress-pdf":
    case "images-to-pdf":
      return (
        [
          "pdf",
          "images-to-pdf",
          "organize-pdf",
          "compress-pdf",
          "merge-pdf",
          "split-pdf",
          "sign-pdf",
        ] as const
      ).filter(
        (item) =>
          item !== task &&
          item !== (task === "images-to-pdf" ? "sign-pdf" : "images-to-pdf"),
      );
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
    case "id-photo":
      return [
        "resize-image",
        "remove-background",
        "remove-exif",
        "kb100",
        "kb200",
      ];
    case "resize-image":
      return ["id-photo", "kb100", "kb200", "compress", undefined];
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
  const examples: Partial<Record<Task, string>> = pdfExamples[locale];
  const example = task && examples[task];
  const labels: Record<string, string> = {
    ...Object.fromEntries(
      tools.map((key) => [key, toolCopy[locale][key].heading]),
    ),
    "remove-background": backgroundCopy[locale].title,
    "blur-photo": blurCopy[locale].title,
    "watermark-photo": watermarkCopy[locale].title,
    "remove-exif": privacyCopy[locale].title,
    ocr: ocrCopy[locale].menu,
    "id-photo": idPhotoCopy[locale].menu,
    "resize-image": resizeCopy[locale].title,
    "images-to-pdf": imagesCopy[locale].title,
    "split-pdf": pdfActions[locale]["split-pdf"].menu,
    "sign-pdf": pdfActions[locale]["sign-pdf"].menu,
    "organize-pdf": organizeCopy[locale].menu,
    "merge-pdf": mergeCopy[locale].menu,
    "compress-pdf": compressCopy[locale].menu,
    pdf: navigationCopy[locale].pdfHeading,
  };
  const copy = toolCopy[locale];
  function toolLinks(items: readonly (Task | undefined)[]) {
    return (
      <ul className="mt-3 grid gap-x-4 gap-y-1 sm:grid-cols-2">
        {items.map((other) => (
          <li key={other ?? "home"}>
            <Button
              asChild
              variant="link"
              size="touch"
              className="justify-start"
            >
              <a href={localePath(locale, other)}>
                <ArrowRight data-icon="inline-start" />
                {task && other
                  ? labels[other]
                  : socialCard(locale, other).heading}
              </a>
            </Button>
          </li>
        ))}
      </ul>
    );
  }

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
        {example && (
          <p
            data-pdf-example=""
            className="mt-4 leading-relaxed text-foreground/80"
          >
            {example}
          </p>
        )}
        {(task === "kb200" || task === "compress") && (
          <GuideExample locale={locale} task={task} />
        )}
        {locale === "uk" && task === "mb1" && (
          <GuideExample
            locale={locale}
            task={task}
            nextStep={copy.mb1.nextStep}
          />
        )}
      </section>
      <section data-related="" className="mt-10 border-t pt-6">
        <h2 className="text-xl font-semibold tracking-tight">
          {task ? copy.related : copy.home.sizes}
        </h2>
        {toolLinks(relatedTasks(task))}
      </section>
      {!task && (
        <section data-conversions="" className="mt-10 border-t pt-6">
          <h2 className="text-xl font-semibold tracking-tight">
            {copy.home.formats}
          </h2>
          <p className="mt-3 leading-relaxed text-foreground/80">
            {copy.home.hint}
          </p>
          {toolLinks(["heic", "png", "webp", "pdf", "images-to-pdf"])}
        </section>
      )}
      {!task && (
        <section data-pdf-tools="" className="mt-10 border-t pt-6">
          <h2 className="text-xl font-semibold tracking-tight">
            {copy.home.pdf}
          </h2>
          {toolLinks([
            "compress-pdf",
            "organize-pdf",
            "merge-pdf",
            "split-pdf",
            "sign-pdf",
            "ocr",
          ])}
        </section>
      )}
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
