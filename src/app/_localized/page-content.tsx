import { dictionaries } from "./dictionaries";
import { LanguageSuggestion } from "./language-navigation";
import {
  defaultLocale,
  supportedLocales,
  type Tool,
  type Locale,
} from "./locales";
import { PhotoTool } from "./photo-tool";
import { toolCopy } from "./tool-copy";
import { resizeCopy } from "./resize-copy";
import { navigationCopy } from "./navigation-copy";
import { ToolLayout } from "./tool-layout";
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
  task?: Tool | "pdf" | "resize-image";
}) {
  return (
    <ToolLayout locale={locale} task={task}>
      {(common) => {
        if (task === "resize-image") {
          const resize = resizeCopy[locale];
          return (
            <PhotoTool
              {...common}
              resizing={resize}
              pdf={false}
              title={resize.title}
              description={resize.description}
            />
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
            title={text?.heading ?? navigationCopy[locale].pdfHeading}
            description={
              text?.introduction ?? navigationCopy[locale].pdfDescription
            }
            suggestion={
              !task &&
              locale === defaultLocale && (
                <LanguageSuggestion labels={suggestions} />
              )
            }
          />
        );
      }}
    </ToolLayout>
  );
}
