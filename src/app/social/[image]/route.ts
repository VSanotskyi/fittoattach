import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { destinations, supportedLocales } from "../../_localized/locales";
import { cardSize, socialCard } from "../../_localized/metadata";
import { artwork } from "./artwork";

export const dynamic = "force-static";
export const dynamicParams = false;

const cards = supportedLocales.flatMap((locale) =>
  destinations.map((task) => ({ locale, task, ...socialCard(locale, task) })),
);

export function generateStaticParams() {
  return cards.map(({ image }) => ({ image }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ image: string }> },
) {
  const { image } = await params;
  const card = cards.find((item) => item.image === image);
  if (!card) return new Response(null, { status: 404 });

  // Bundle the existing local font with Cyrillic coverage at build time.
  const [font, logo] = await Promise.all([
    readFile(
      join(
        process.cwd(),
        "node_modules/pdfjs-dist/standard_fonts/LiberationSans-Bold.ttf",
      ),
    ),
    readFile(join(process.cwd(), "public/brand.svg")),
  ]);
  return new ImageResponse(
    artwork(card, "data:image/svg+xml;base64," + logo.toString("base64")),
    {
      ...cardSize,
      fonts: [
        { name: "Liberation Sans", data: font, weight: 700, style: "normal" },
      ],
    },
  );
}
