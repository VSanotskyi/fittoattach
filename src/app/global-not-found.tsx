import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Page not found | Fit to Attach",
  icons: { icon: "/brand.svg" },
};

export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body className="bg-stone-50 font-sans text-stone-950">
        <header className="border-b border-teal-900/10 bg-white">
          <div className="mx-auto flex min-h-16 max-w-5xl items-center gap-2 px-3 font-semibold tracking-tight text-teal-950 sm:px-8 sm:text-lg">
            <span
              aria-hidden="true"
              className="size-7 shrink-0 bg-[url('/brand.svg')] bg-contain bg-no-repeat sm:size-8"
            />
            <span>Fit to Attach</span>
          </div>
        </header>
        <main className="mx-auto max-w-3xl px-5 py-12 sm:px-12 sm:py-20">
          <div className="border-l-4 border-teal-700 pl-5 sm:pl-8">
            <h1 className="text-3xl leading-tight font-semibold tracking-tight sm:text-6xl">
              Page not found
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-stone-700">
              We couldn&apos;t find the page you were looking for.
            </p>
            {/* Use document navigation from the static host's fallback. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/"
              className="mt-4 inline-flex min-h-11 items-center rounded-md font-semibold text-teal-800 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              Back to home
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
