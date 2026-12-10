import { dictionaries } from "./dictionaries";
import { LanguageSuggestion } from "./language-navigation";
import { defaultLocale, supportedLocales, type Locale } from "./locales";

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
        <h1 className="max-w-2xl text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-6xl">
          {text.heading}
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-stone-700">
          {text.introduction}
        </p>
        <p className="mt-5 text-sm font-medium text-stone-600">{text.status}</p>
        {locale === defaultLocale && (
          <LanguageSuggestion labels={suggestions} />
        )}
      </div>
    </main>
  );
}
