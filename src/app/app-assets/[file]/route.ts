import { readFile } from "node:fs/promises";
import type { MetadataRoute } from "next";
import { ImageResponse } from "next/og";
import { createElement } from "react";
import {
  localePath,
  supportedLocales,
  type Locale,
} from "../../_localized/locales";
import { siteName, themeColor } from "../../_localized/seo";

export const dynamic = "force-static";
export const dynamicParams = false;

const sizes = [180, 192, 512];
const icon = (size: number) => `icon-${size}.png`;
const maskable = "icon-maskable-512.png";
const descriptions = {
  en: "Compress photos, edit PDFs and extract text on your device. Your files stay with you.",
  de: "Fotos komprimieren, PDFs bearbeiten und Text erkennen. Deine Dateien bleiben auf deinem Gerät.",
  fr: "Compressez vos photos, modifiez vos PDF et extrayez du texte. Vos fichiers restent sur votre appareil.",
  it: "Comprimi foto, modifica PDF ed estrai il testo. I file restano sul tuo dispositivo.",
  es: "Comprime fotos, edita archivos PDF y extrae texto. Tus archivos se quedan en tu dispositivo.",
  uk: "Стискай фото, редагуй PDF і розпізнавай текст. Файли залишаються на твоєму пристрої.",
} satisfies Record<Locale, string>;

export function generateStaticParams() {
  return [
    ...supportedLocales.map((locale) => ({ file: locale + ".webmanifest" })),
    ...sizes.map((size) => ({ file: icon(size) })),
    { file: maskable },
  ];
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  const locale = supportedLocales.find(
    (lang) => file === lang + ".webmanifest",
  );
  if (locale) {
    const manifest: MetadataRoute.Manifest = {
      id: "/",
      name: siteName,
      short_name: siteName,
      description: descriptions[locale],
      categories: ["utilities", "productivity"],
      lang: locale,
      start_url: localePath(locale),
      scope: "/",
      display: "standalone",
      theme_color: themeColor,
      background_color: "#ffffff",
      icons: [
        ...sizes.map((size) => ({
          src: "/app-assets/" + icon(size),
          sizes: `${size}x${size}`,
          type: "image/png",
        })),
        {
          src: "/app-assets/" + maskable,
          sizes: "512x512",
          type: "image/png",
          purpose: "maskable",
        },
      ],
    };
    return Response.json(manifest, {
      headers: { "Content-Type": "application/manifest+json" },
    });
  }

  const size =
    file === maskable ? 512 : sizes.find((value) => icon(value) === file);
  if (!size) return new Response(null, { status: 404 });
  const logo = await readFile("public/brand.svg", "base64");
  const dimensions = { width: size, height: size };
  // Keep the full white mark inside the maskable icon's 40% safe radius.
  const mark = file === maskable ? 384 : size;
  const image = createElement("img", {
    width: mark,
    height: mark,
    src: "data:image/svg+xml;base64," + logo,
  });
  if (file !== maskable && size !== 180)
    return new ImageResponse(image, dimensions);
  // Both adaptive icons and Apple touch icons need an opaque background.
  return new ImageResponse(
    createElement(
      "div",
      {
        style: {
          ...dimensions,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: themeColor,
        },
      },
      image,
    ),
    dimensions,
  );
}
