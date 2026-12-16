import { dictionaries } from "./dictionaries";
import { resizeCopy } from "./resize-copy";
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

const limitHints = {
  en: {
    strict: (custom: string, unit: string) =>
      `For strictly less than 200 KB, choose “${custom}”, select ${unit} and enter 190.`,
    pixels:
      "500 KB limits the file size. Pixels specify the width and height of the image.",
  },
  de: {
    strict: (custom: string, unit: string) =>
      `Für weniger als 200 KB wähle „${custom}“, stelle die Einheit auf ${unit} und gib 190 ein.`,
    pixels:
      "500 KB begrenzen die Dateigröße. Pixel geben die Breite und Höhe des Bildes an.",
  },
  fr: {
    strict: (custom: string, unit: string) =>
      `Pour rester strictement sous 200 Ko, choisissez « ${custom} », sélectionnez ${unit} et saisissez 190.`,
    pixels:
      "La limite de 500 Ko concerne le poids du fichier. Les pixels indiquent la largeur et la hauteur de l’image.",
  },
  it: {
    strict: (custom: string, unit: string) =>
      `Per restare sotto i 200 KB, scegli «${custom}», seleziona ${unit} e inserisci 190.`,
    pixels:
      "Il limite di 500 KB riguarda il peso del file. I pixel indicano la larghezza e l’altezza dell’immagine.",
  },
  es: {
    strict: (custom: string, unit: string) =>
      `Si el formulario exige menos de 200 KB, elige «${custom}», selecciona ${unit} y escribe 190.`,
    pixels:
      "El límite de 500 KB se aplica al tamaño del archivo. Los píxeles indican el ancho y el alto de la imagen.",
  },
  uk: {
    strict: (custom: string, unit: string) =>
      `Якщо форма вимагає менше ніж 200 КБ, обери «${custom}», перемкни одиниці на ${unit} і введи 190.`,
    pixels:
      "500 КБ — це обмеження розміру файлу. У пікселях вимірюють ширину й висоту зображення.",
  },
} satisfies Record<
  Locale,
  { strict: (custom: string, unit: string) => string; pixels: string }
>;

type ExampleProps = { locale: Locale } & (
  | { task?: Tool; nextStep: string }
  | { task: "kb200" | "compress"; nextStep?: never }
);

export function GuideExample({ locale, task, nextStep }: ExampleProps) {
  const photo = dictionaries[locale].photo;
  const hint = limitHints[locale];
  const strict = nextStep === undefined && task === "kb200";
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
        {strict ? (
          hint.strict(photo.customLimit, photo.kilobytes)
        ) : (
          <>
            {nextStep ?? hint.pixels}{" "}
            <a
              href={localePath(
                locale,
                nextStep === undefined ? "resize-image" : next,
              )}
              className="font-medium text-primary underline underline-offset-4 hover:text-secondary-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              {nextStep === undefined
                ? resizeCopy[locale].title
                : toolCopy[locale][next].heading}
            </a>
          </>
        )}
      </p>
    </div>
  );
}
