import { appendFile, writeFile } from "node:fs/promises";
import {
  destinations,
  localePath,
  supportedLocales,
} from "../src/app/_localized/locales.ts";

const origin = "https://fittoattach.com";
export const productionUrls = supportedLocales.flatMap((locale) =>
  destinations.map((task) => origin + localePath(locale, task)),
);

const blocksIndexing = (value) => /\b(?:noindex|none)\b/i.test(value);

// Inspect the static head returned to crawlers, ignoring scripts and comments.
function metadata(html) {
  const head = html
    .split(/<\/head>/i, 1)[0]
    .replace(/<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  const canonicals = [];
  let noindex = false;
  for (const [tag, type] of head.matchAll(/<(link|meta)\b[^>]*>/gi)) {
    const attrs = Object.fromEntries(
      Array.from(
        tag.matchAll(/\s([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g),
        ([, key, double, single, bare]) => [
          key.toLowerCase(),
          double ?? single ?? bare,
        ],
      ),
    );
    if (
      type.toLowerCase() === "link" &&
      /(?:^|\s)canonical(?:\s|$)/i.test(attrs.rel)
    )
      canonicals.push(attrs.href ?? "");
    if (
      type.toLowerCase() === "meta" &&
      /^(robots|googlebot)$/i.test(attrs.name) &&
      blocksIndexing(attrs.content)
    )
      noindex = true;
  }
  return { canonicals, noindex };
}

export async function checkPage(url) {
  const startedAt = new Date().toISOString();
  const start = performance.now();
  const result = {
    url,
    startedAt,
    status: null,
    cfRay: null,
    cache: null,
    canonicals: [],
    noindex: null,
    issues: [],
  };
  try {
    const response = await fetch(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(15000),
      headers: {
        "user-agent": "FitToAttach-Production-Monitor/1.0",
        accept: "text/html",
      },
    });
    result.status = response.status;
    result.cfRay = response.headers.get("cf-ray");
    result.cache = response.headers.get("cf-cache-status");
    if (response.status !== 200) result.issues.push("HTTP " + response.status);
    const html = await response.text();
    const { canonicals, noindex } = metadata(html);
    result.canonicals = canonicals;
    result.noindex =
      noindex || blocksIndexing(response.headers.get("x-robots-tag"));
    if (response.status === 200) {
      if (!/^text\/html\b/i.test(response.headers.get("content-type")))
        result.issues.push("Expected HTML");
      if (canonicals.length !== 1 || canonicals[0] !== url)
        result.issues.push("Invalid canonical");
      if (result.noindex) result.issues.push("Indexing blocked");
    }
  } catch (error) {
    result.issues.push(
      error.name === "TimeoutError" ? "Timeout" : "Request failed",
    );
    result.error = error.cause?.code ?? error.message;
  }
  return { ...result, durationMs: Math.round(performance.now() - start) };
}

export async function monitor() {
  const results = [];
  // Limit concurrent requests and retain the first failure, even if it was transient.
  for (let i = 0; i < productionUrls.length; i += 4) {
    results.push(
      ...(await Promise.all(productionUrls.slice(i, i + 4).map(checkPage))),
    );
  }
  return results;
}

if (import.meta.main) {
  const results = await monitor();
  const failed = results.filter((row) => row.issues.length);
  await writeFile(
    "production-monitor.json",
    JSON.stringify(results, null, 2) + "\n",
  );
  const summary = [
    `## Production monitor — ${results.length - failed.length}/${results.length} passed`,
    "",
    ...failed.map(
      (row) =>
        `- ${row.url} — ${row.issues.join(", ")} at ${row.startedAt} (${row.durationMs} ms), CF-Ray ${row.cfRay?.replace(/[^a-zA-Z0-9-]/g, "") || "unavailable"}`,
    ),
    "",
  ].join("\n");
  console.log(summary);
  if (process.env.GITHUB_STEP_SUMMARY)
    await appendFile(process.env.GITHUB_STEP_SUMMARY, summary);
  if (failed.length || !results.length) process.exitCode = 1;
}
