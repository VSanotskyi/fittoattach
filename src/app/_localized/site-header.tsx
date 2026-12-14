import { dictionaries } from "./dictionaries";
import { LanguageNavigation } from "./language-navigation";
import { localePath, type Locale, type Tool } from "./locales";
import { siteName } from "./seo";

export function SiteHeader({ locale, task }: { locale: Locale; task?: Tool }) {
  return (
    <header className="relative z-10 border-b border-teal-900/10 bg-white">
      <div className="mx-auto flex min-h-16 max-w-5xl items-center justify-between gap-2 px-3 sm:gap-5 sm:px-8">
        <a
          href={localePath(locale)}
          className="inline-flex min-h-11 min-w-0 items-center gap-2 rounded-md font-semibold tracking-tight text-teal-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:text-lg"
        >
          <span
            aria-hidden="true"
            className="size-7 shrink-0 bg-[url('/brand.svg')] bg-contain bg-no-repeat sm:size-8"
          />
          <span className="whitespace-nowrap">{siteName}</span>
        </a>
        <LanguageNavigation
          locale={locale}
          task={task}
          label={dictionaries[locale].languageNavigation}
        />
      </div>
    </header>
  );
}
