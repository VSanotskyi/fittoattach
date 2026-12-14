import type { Locale } from "./locales";

export function formatSize(bytes: number, locale: Locale) {
  const divisor = bytes >= 1_000_000 ? 1_000_000 : bytes >= 1_000 ? 1_000 : 1;
  const unit =
    divisor === 1_000_000
      ? "megabyte"
      : divisor === 1_000
        ? "kilobyte"
        : "byte";
  return new Intl.NumberFormat(locale, {
    style: "unit",
    unit,
    unitDisplay: "short",
    maximumFractionDigits: 2,
  }).format(bytes / divisor);
}
