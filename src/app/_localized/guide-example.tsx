import { formatSize } from "./format-size";
import { localePath, type Locale, type Tool } from "./locales";
import { toolCopy } from "./tool-copy";

const labels: Record<Locale, { heading: string; note: string }> = {
  en: {
    heading: "Example from a Chromium test",
    note: "We used a synthetic image. File size and dimensions vary with the image and browser.",
  },
  de: {
    heading: "Beispiel aus einem Test mit Chromium",
    note: "Wir haben ein künstlich erzeugtes Bild verwendet. Dateigröße und Pixelmaße hängen vom Bild und vom Browser ab.",
  },
  fr: {
    heading: "Exemple de test dans Chromium",
    note: "Nous avons utilisé une image de synthèse. Le poids et les dimensions varient selon l’image et le navigateur.",
  },
  it: {
    heading: "Esempio di prova con Chromium",
    note: "Abbiamo usato un’immagine sintetica. Il peso e le dimensioni variano in base all’immagine e al browser.",
  },
  es: {
    heading: "Ejemplo de una prueba en Chromium",
    note: "Usamos una imagen sintética. El peso y las dimensiones varían según la imagen y el navegador.",
  },
  uk: {
    heading: "Приклад обробки в Chromium",
    note: "Для тесту ми створили штучне зображення. Розмір файлу й роздільність залежать від зображення та браузера.",
  },
};

// Measured with the browser fixtures documented in docs/seo.md.
const portrait = {
  format: "JPEG",
  bytes: 10_498_543,
  width: 1600,
  height: 2400,
};
type Sample = typeof portrait;
const examples: Record<
  Tool | "home",
  { input: Sample; bytes: number; width: number; height: number; next: Tool }
> = {
  home: {
    input: portrait,
    bytes: 1_963_983,
    width: 1600,
    height: 2400,
    next: "mb1",
  },
  kb100: {
    input: portrait,
    bytes: 91_085,
    width: 379,
    height: 569,
    next: "kb200",
  },
  kb200: {
    input: portrait,
    bytes: 159_992,
    width: 506,
    height: 759,
    next: "kb100",
  },
  compress: {
    input: portrait,
    bytes: 498_654,
    width: 900,
    height: 1350,
    next: "kb200",
  },
  mb1: {
    input: portrait,
    bytes: 882_419,
    width: 1200,
    height: 1800,
    next: "compress",
  },
  png: {
    input: { format: "PNG", bytes: 251, width: 64, height: 48 },
    bytes: 798,
    width: 64,
    height: 48,
    next: "webp",
  },
  webp: {
    input: { format: "WebP", bytes: 10_758_982, width: 2400, height: 1600 },
    bytes: 3_154_316,
    width: 2400,
    height: 1600,
    next: "png",
  },
  heic: {
    input: { format: "HEIC", bytes: 530, width: 64, height: 48 },
    bytes: 934,
    width: 64,
    height: 48,
    next: "compress",
  },
};

export function GuideExample({
  locale,
  task,
  nextStep,
}: {
  locale: Locale;
  task?: Tool;
  nextStep: string;
}) {
  const { input, bytes, width, height, next } = examples[task ?? "home"];
  const { heading, note } = labels[locale];
  return (
    <div className="mt-6 border-l-2 border-primary pl-4 text-foreground/80">
      <figure>
        <figcaption className="font-semibold">{heading}</figcaption>
        <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm tabular-nums">
          <span>
            {input.format} · {formatSize(input.bytes, locale)} · {input.width} ×{" "}
            {input.height} px
          </span>
          <span>
            → JPEG · {formatSize(bytes, locale)} · {width} × {height} px
          </span>
        </p>
        <p className="mt-2 text-sm leading-relaxed">{note}</p>
      </figure>
      <p className="mt-3 leading-relaxed">
        {nextStep}{" "}
        <a
          href={localePath(locale, next)}
          className="font-medium text-primary underline underline-offset-4 hover:text-secondary-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          {toolCopy[locale][next].heading}
        </a>
      </p>
    </div>
  );
}
