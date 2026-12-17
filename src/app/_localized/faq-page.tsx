import { ocrCopy } from "./ocr-copy";
import { idPhotoCopy } from "./id-photo-copy";
import { organizeCopy } from "./organize-copy";
import { pdfActions } from "./pdf-actions-copy";
import { mergeGuide } from "./merge-guide";
import { mergeCopy } from "./merge-copy";
import { compressCopy } from "./compress-copy";
import { resizeGuide } from "./resize-guide";
import { blurCopy } from "./blur-copy";
import { watermarkCopy } from "./watermark-copy";
import { privacyCopy } from "./privacy-copy";
import { backgroundCopy } from "./background-copy";
import { resizeCopy } from "./resize-copy";
import { imagesCopy } from "./images-copy";
import { GuideExample } from "./guide-example";
import { ArrowUpRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FaqContents } from "./faq-contents";
import { dictionaries } from "./dictionaries";
import { toolCopy } from "./tool-copy";
import { localePath, tools, type Locale } from "./locales";
import { SiteHeader } from "./site-header";
import { navigationCopy, photoPdfQuestions } from "./navigation-copy";

export function FaqPage({ locale }: { locale: Locale }) {
  const copy = navigationCopy[locale];
  const { kilobytes, megabytes } = dictionaries[locale].photo;
  const topics = {
    home: copy.photos,
    pdf: copy.pdfImages,
    kb100: "100 " + kilobytes,
    kb200: "200 " + kilobytes,
    compress: "500 " + kilobytes,
    mb1: "1 " + megabytes,
    heic: "HEIC",
    webp: "WebP",
    png: "PNG",
  };
  const groups = [undefined, ...tools].map((task) => {
    const text = task ? toolCopy[locale][task] : dictionaries[locale];
    return {
      id: task ?? "home",
      topic: topics[task ?? "home"],
      title: text.heading,
      href: localePath(locale, task),
      questions: text.guide.questions,
      example: (
        <GuideExample locale={locale} task={task} nextStep={text.nextStep} />
      ),
    };
  });
  groups.splice(1, 0, {
    id: "pdf",
    example: <></>,
    topic: topics.pdf,
    title: copy.pdfHeading,
    href: localePath(locale, "pdf"),
    questions: [
      { question: copy.question, answer: copy.answer },
      copy.cropPage,
      copy.formatChoice,
    ],
  });
  groups.splice(2, 0, {
    id: "merge-pdf",
    example: <></>,
    topic: mergeCopy[locale].menu,
    title: mergeCopy[locale].title,
    href: localePath(locale, "merge-pdf"),
    questions: mergeGuide[locale].questions,
  });
  for (const [index, id] of (
    ["organize-pdf", "split-pdf", "sign-pdf"] as const
  ).entries()) {
    const { menu, title, question, answer } =
      id === "organize-pdf" ? organizeCopy[locale] : pdfActions[locale][id];
    groups.splice(index + 3, 0, {
      id,
      example: <></>,
      topic: menu,
      title,
      href: localePath(locale, id),
      questions: [{ question, answer }],
    });
  }
  const compress = compressCopy[locale];
  groups.splice(2, 0, {
    id: "compress-pdf",
    example: <></>,
    topic: compress.menu,
    title: compress.title,
    href: localePath(locale, "compress-pdf"),
    questions: [
      { question: compress.question, answer: compress.answer },
      compress.savings,
    ],
  });
  const images = imagesCopy[locale];
  groups.splice(2, 0, {
    id: "images-to-pdf",
    example: <></>,
    topic: images.menu,
    title: images.title,
    href: localePath(locale, "images-to-pdf"),
    questions: [
      { question: images.question, answer: images.answer },
      ...photoPdfQuestions[locale],
    ],
  });
  const ocr = ocrCopy[locale];
  groups.splice(2, 0, {
    id: "ocr",
    topic: ocr.menu,
    example: <></>,
    title: ocr.title,
    href: localePath(locale, "ocr"),
    questions: [{ question: ocr.question, answer: ocr.answer }],
  });
  const portrait = idPhotoCopy[locale];
  groups.splice(1, 0, {
    id: "id-photo",
    topic: portrait.menu,
    example: <></>,
    title: portrait.title,
    href: localePath(locale, "id-photo"),
    questions: [{ question: portrait.question, answer: portrait.answer }],
  });
  const background = backgroundCopy[locale];
  groups.splice(1, 0, {
    id: "remove-background",
    example: <></>,
    topic: background.menu,
    title: background.title,
    href: localePath(locale, "remove-background"),
    questions: [{ question: background.question, answer: background.answer }],
  });
  const privacy = privacyCopy[locale];
  groups.splice(2, 0, {
    id: "remove-exif",
    example: <></>,
    topic: copy.metadata,
    title: privacy.title,
    href: localePath(locale, "remove-exif"),
    questions: [{ question: privacy.question, answer: privacy.answer }],
  });
  const blur = blurCopy[locale];
  groups.splice(3, 0, {
    id: "blur-photo",
    example: <></>,
    topic: blur.menu,
    title: blur.title,
    href: localePath(locale, "blur-photo"),
    questions: [{ question: blur.question, answer: blur.warning }],
  });
  const watermark = watermarkCopy[locale];
  groups.splice(4, 0, {
    id: "watermark-photo",
    example: <></>,
    topic: watermark.menu,
    title: watermark.title,
    href: localePath(locale, "watermark-photo"),
    questions: [{ question: watermark.question, answer: watermark.answer }],
  });
  groups.splice(1, 0, {
    id: "resize-image",
    example: <></>,
    topic: resizeCopy[locale].menu,
    title: resizeCopy[locale].title,
    href: localePath(locale, "resize-image"),
    questions: resizeGuide[locale].questions,
  });
  return (
    <>
      <SiteHeader locale={locale} task="faq" />
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto max-w-3xl px-5 py-10 sm:px-12 sm:py-16 lg:grid lg:max-w-5xl lg:grid-cols-[minmax(0,1fr)_13rem] lg:items-start lg:gap-x-8 lg:px-6 xl:gap-x-12 xl:px-12"
      >
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-5xl">
            {copy.faqTitle}
          </h1>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            {copy.description}
          </p>
        </div>
        <FaqContents
          locale={locale}
          topics={groups.map(({ id, topic }) => ({ id, topic }))}
        />
        <div className="grid min-w-0 gap-5 lg:col-start-1 lg:mt-6">
          {groups.map((group) => (
            <section
              tabIndex={-1}
              key={group.id}
              id={group.id}
              className="scroll-mt-4"
            >
              <Card>
                <CardHeader>
                  <CardTitle>
                    <h2>
                      <a
                        className="inline-flex items-center gap-2 underline-offset-4 hover:underline"
                        href={group.href}
                      >
                        {group.title}
                        <ArrowUpRight className="size-4 shrink-0" aria-hidden />
                      </a>
                    </h2>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <dl className="grid gap-5">
                    {group.questions.map(({ question, answer }) => (
                      <div key={question}>
                        <dt className="font-semibold">{question}</dt>
                        <dd className="mt-1 leading-relaxed text-muted-foreground">
                          {answer}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  {group.example}
                </CardContent>
              </Card>
            </section>
          ))}
        </div>
      </main>
    </>
  );
}
