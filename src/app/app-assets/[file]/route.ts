import { readFile } from "node:fs/promises";
import type { MetadataRoute } from "next";
import { ImageResponse } from "next/og";
import { createElement } from "react";
import { localePath, supportedLocales } from "../../_localized/locales";
import { siteName } from "../../_localized/seo";

export const dynamic = "force-static";
export const dynamicParams = false;

const sizes = [180, 192, 512];
const icon = (size: number) => `icon-${size}.png`;

export function generateStaticParams() {
  return [
    ...supportedLocales.map((locale) => ({ file: locale + ".webmanifest" })),
    ...sizes.map((size) => ({ file: icon(size) })),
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
      lang: locale,
      start_url: localePath(locale),
      scope: "/",
      display: "standalone",
      theme_color: "#006c5d",
      background_color: "#ffffff",
      icons: sizes.map((size) => ({
        src: "/app-assets/" + icon(size),
        sizes: `${size}x${size}`,
        type: "image/png",
      })),
    };
    return Response.json(manifest, {
      headers: { "Content-Type": "application/manifest+json" },
    });
  }

  const size = sizes.find((value) => icon(value) === file);
  if (!size) return new Response(null, { status: 404 });
  const logo = await readFile("public/brand.svg", "base64");
  const dimensions = { width: size, height: size };
  return new ImageResponse(
    createElement("img", {
      ...dimensions,
      src: "data:image/svg+xml;base64," + logo,
    }),
    dimensions,
  );
}
