/* eslint-disable @next/next/no-img-element -- next/og rasterizes the embedded logo at build time. */
import { pdfActions } from "../../_localized/pdf-actions-copy";
import { blurCopy } from "../../_localized/blur-copy";
import { watermarkCopy } from "../../_localized/watermark-copy";
import { navigationCopy } from "../../_localized/navigation-copy";
import { dictionaries } from "../../_localized/dictionaries";
import type { Destination, Locale } from "../../_localized/locales";
import { siteName } from "../../_localized/seo";

export function artwork(
  {
    locale,
    task,
    heading,
  }: { locale: Locale; task: Destination | undefined; heading: string },
  logo: string,
) {
  const { kilobytes, megabytes } = dictionaries[locale].photo;
  const labels: Record<Destination | "home", string> = {
    home: "2 " + megabytes,
    mb1: "1 " + megabytes,
    kb100: "100 " + kilobytes,
    kb200: "200 " + kilobytes,
    compress: "500 " + kilobytes,
    heic: "HEIC → JPG",
    png: "PNG → JPG",
    webp: "WebP → JPG",
    ocr: "OCR / TXT",
    pdf: "PDF → JPG / PNG",
    "split-pdf": "PDF → 1, 2, 3",
    "sign-pdf": pdfActions[locale]["sign-pdf"].menu,
    "organize-pdf": "3 → 1 → 2",
    "merge-pdf": "PDF + PDF",
    "compress-pdf": "PDF ↓",
    "images-to-pdf": "JPG → PDF",
    "blur-photo": blurCopy[locale].blur,
    "watermark-photo": watermarkCopy[locale].menu,
    "remove-exif": "EXIF → PNG",
    "remove-background": "AI → PNG",
    "id-photo": "600 × 600",
    "resize-image": "px / %",
    faq: navigationCopy[locale].faq,
  };
  return (
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        backgroundColor: "#f7f8f3",
        color: "#102f2c",
        fontWeight: 700,
      }}
    >
      <div
        style={{
          display: "flex",
          width: 740,
          flexDirection: "column",
          padding: "62px 20px 62px 70px",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            fontSize: 40,
            color: "#006c5d",
            borderLeft: "7px solid #006c5d",
            paddingLeft: 18,
            letterSpacing: -1,
          }}
        >
          {siteName}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: heading.length > 42 ? 60 : heading.length > 31 ? 68 : 76,
            letterSpacing: -2,
            lineHeight: 1.08,
            textWrap: "balance",
          }}
        >
          {heading.replace(/(\d) (KB|MB|Ko|Mo|КБ|МБ)/g, "$1\u00a0$2")}
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            color: "#006c5d",
            fontSize: 29,
          }}
        >
          <div
            style={{
              display: "flex",
              border: "2px solid #99c3b8",
              borderRadius: 12,
              padding: "6px 12px",
              marginRight: 16,
              fontSize: 23,
            }}
          >
            {locale.toUpperCase()}
          </div>
          fittoattach.com
        </div>
      </div>
      <div
        style={{
          display: "flex",
          width: 460,
          height: 630,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#00574d",
          backgroundImage:
            "radial-gradient(circle at 90% 10%, #0a8674, #00574d)",
        }}
      >
        <div
          style={{
            display: "flex",
            position: "absolute",
            width: 298,
            height: 350,
            backgroundColor: "#a3e6d2",
            borderRadius: 32,
            transform: "rotate(-12deg)",
          }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            width: 300,
            height: 350,
            borderRadius: 32,
            backgroundColor: "#ffffff",
            color: "#006c5d",
            transform: "rotate(6deg)",
          }}
        >
          <img src={logo} width={154} height={154} alt="" />
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginTop: 34,
              fontSize:
                task === "sign-pdf"
                  ? 22
                  : task === "pdf" || task === "split-pdf"
                    ? 27
                    : 36,
              backgroundColor: "#ffde91",
              color: "#123a34",
              padding: "10px 18px",
              borderRadius: 14,
            }}
          >
            {labels[task ?? "home"]}
          </div>
        </div>
      </div>
    </div>
  );
}
