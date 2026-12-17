import { parseArgs } from "node:util";

const host = "fittoattach.com";
const origin = "https://" + host;
const key = "4c3fa5a439f45c1b5ba5eaedf1d76eaf";

function validateDate(date) {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    Number.isNaN(Date.parse(date)) ||
    new Date(date).toISOString().slice(0, 10) !== date
  ) {
    throw new Error("Expected a valid YYYY-MM-DD publication date");
  }
}

// Accept only the static export's simple, dated, trailing-slash URLs.
export function sitemapEntries(xml) {
  const body = xml
    .trim()
    .match(
      /^(?:<\?xml\s[^>]*>\s*)?<urlset(?:\s[^>]*)?>([\s\S]*)<\/urlset>$/,
    )?.[1];
  const entries = body?.split("<url>");
  if (!entries || entries.length < 2 || entries[0].trim())
    throw new Error("Missing sitemap entries");
  return entries.slice(1).map((entry) => {
    const match = entry.match(
      /^\s*<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>\s*<\/url>\s*$/,
    );
    if (!match) throw new Error("Unexpected sitemap entry");
    const [, url, modified] = match;
    validateDate(modified);
    if (
      !url.startsWith(origin + "/") ||
      !/^\/(?:[a-z0-9-]+\/)*$/.test(url.slice(origin.length))
    )
      throw new Error("Unexpected sitemap URL");
    return { url, modified };
  });
}

export function publishedUrls(xml, date) {
  validateDate(date);
  const urls = sitemapEntries(xml)
    .filter((entry) => entry.modified === date)
    .map((entry) => entry.url);
  return [...new Set(urls)];
}

async function readProduction(path) {
  const response = await fetch(origin + path, {
    redirect: "error",
    signal: AbortSignal.timeout(15000),
  });
  if (response.status !== 200)
    throw new Error(path + " returned " + response.status);
  return response.text();
}

export async function notify(date, submit = false) {
  const urls = publishedUrls(await readProduction("/sitemap.xml"), date);
  console.log(date, urls.length, "published URLs", urls);
  if (!submit || !urls.length) return;
  if ((await readProduction("/" + key + ".txt")).trim() !== key)
    throw new Error("IndexNow key mismatch");
  const response = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(15000),
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host, key, urlList: urls }),
  });
  if (![200, 202].includes(response.status))
    throw new Error("IndexNow returned " + response.status);
  console.log("IndexNow response", response.status);
}

if (import.meta.main) {
  const { values } = parseArgs({
    options: { date: { type: "string" }, submit: { type: "boolean" } },
  });
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  await notify(values.date ?? yesterday, values.submit);
}
