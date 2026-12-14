import { dictionaries } from "./dictionaries";
import { LanguageSuggestion } from "./language-navigation";
import { defaultLocale, supportedLocales, type Locale } from "./locales";

import { PhotoTool } from "./photo-tool";

const suggestions = Object.fromEntries(
  supportedLocales
    .filter((locale) => locale !== defaultLocale)
    .map((locale) => {
      const { suggestion, dismiss } = dictionaries[locale];
      return [locale, { suggestion, dismiss }];
    }),
);

export function PageContent({ locale }: { locale: Locale }) {
  const text = dictionaries[locale];

  return (
    <main className="mx-auto max-w-3xl px-5 py-12 sm:px-12 sm:py-20">
      <div className="border-l-4 border-teal-700 pl-5 sm:pl-8">
        <h1 className="max-w-2xl text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl">
          {text.heading}
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-stone-700">
          {text.introduction}
        </p>
        {locale === defaultLocale && (
          <LanguageSuggestion labels={suggestions} />
        )}
      </div>
      <PhotoTool text={text.photo} locale={locale} />
      <section className="mt-12 border-t pt-8">
        <h2 className="text-xl font-semibold tracking-tight">
          {text.guide.heading}
        </h2>
        <ol className="mt-4 list-decimal space-y-3 pl-5 leading-relaxed text-stone-700 marker:font-semibold marker:text-teal-700">
          {text.guide.steps.map((step) => (
            <li key={step} className="pl-2">
              {step}
            </li>
          ))}
        </ol>
        <div className="mt-6 divide-y border-y">
          {text.guide.questions.map(({ question, answer }, index) => (
            <details key={question} open={index === 0} className="py-4">
              <summary className="cursor-pointer rounded-sm font-medium marker:text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-4">
                {question}
              </summary>
              <p className="mt-2 leading-relaxed text-stone-700">{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
