import { afterEach, expect, it, vi } from "vitest";
import { checkPage, monitor, productionUrls } from "../../scripts/monitor.mjs";

const url = "https://fittoattach.com/fr/convertir-heic-en-jpg/";
const sitemapUrl = "https://fittoattach.com/sitemap.xml";
const pdfUrl = "https://fittoattach.com/uk/organize-pdf/";
function sitemap(urls: string[]) {
  const entries = urls.map(
    (loc) => `<url><loc>${loc}</loc><lastmod>2026-12-17</lastmod></url>`,
  );
  return new Response(
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries.join("\n")}</urlset>`,
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
}
const canonical = `<link href='${url}' rel="canonical">`;
function html(head: string, robots = "") {
  return new Response(`<html><head>${head}</head><body></body></html>`, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "X-Robots-Tag": robots,
    },
  });
}

afterEach(() => vi.unstubAllGlobals());

it("records a 500 with its Cloudflare ID and still checks all 138 pages exactly once", async () => {
  const request = vi.fn(async (target: string) => {
    if (target === sitemapUrl) return sitemap(productionUrls);
    if (target === url)
      return new Response("server error", {
        status: 500,
        headers: { "CF-Ray": "example-CDG", "CF-Cache-Status": "MISS" },
      });
    return html(`<link rel="canonical" href="${target}">`);
  });
  vi.stubGlobal("fetch", request);
  const results = await monitor();
  expect(results).toHaveLength(139);
  expect(new Set(productionUrls).size).toBe(138);
  expect(request.mock.calls.map(([target]) => target)).toEqual([
    ...productionUrls,
    sitemapUrl,
  ]);
  expect(request).toHaveBeenCalledWith(
    url,
    expect.objectContaining({
      redirect: "manual",
      signal: expect.any(AbortSignal),
    }),
  );
  const failures = results.filter((row) => row.issues.length);
  expect(failures).toHaveLength(1);
  expect(failures[0]).toMatchObject({
    url,
    status: 500,
    cfRay: "example-CDG",
    cache: "MISS",
    issues: ["HTTP 500"],
    startedAt: expect.stringMatching(/Z$/),
    durationMs: expect.any(Number),
  });
});

it("detects a missing PDF page even when another URL takes its place", async () => {
  const swapped = productionUrls.map((target) =>
    target === pdfUrl ? url : target,
  );
  vi.stubGlobal("fetch", async () => sitemap(swapped));
  const row = await checkPage(sitemapUrl);
  expect(row.issues).toContain("Missing URL: " + pdfUrl);
  expect(row.issues).toContain("Duplicate sitemap URLs");
});

it("flags stale routes without requesting any sitemap target", async () => {
  const request = vi.fn(async () =>
    sitemap([...productionUrls, "https://fittoattach.com/old/"]),
  );
  vi.stubGlobal("fetch", request);
  expect((await checkPage(sitemapUrl)).issues).toEqual([
    "Unexpected sitemap URLs",
  ]);
  expect(request).toHaveBeenCalledTimes(1);
});

it("rejects an HTML fallback, an invalid sitemap and a redirected sitemap", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValueOnce(html(canonical))
      .mockResolvedValueOnce(
        new Response("<urlset></urlset>", {
          headers: { "Content-Type": "text/xml" },
        }),
      )
      .mockResolvedValueOnce(Response.redirect(url, 302)),
  );
  expect((await checkPage(sitemapUrl)).issues).toContain("Expected XML");
  expect((await checkPage(sitemapUrl)).issues).toContain("Invalid sitemap");
  expect((await checkPage(sitemapUrl)).issues).toEqual(["HTTP 302"]);
});

it.each([
  ["", "", "Invalid canonical"],
  [canonical.replace(url, "https://fittoattach.com/"), "", "Invalid canonical"],
  [canonical + canonical, "", "Invalid canonical"],
  [
    canonical + '<meta content="NOINDEX, follow" name="robots">',
    "",
    "Indexing blocked",
  ],
  [
    canonical + '<meta name="googlebot" content="none">',
    "",
    "Indexing blocked",
  ],
  [canonical, "googlebot: noindex", "Indexing blocked"],
])("detects an indexing problem in %s and %s", async (head, header, issue) => {
  vi.stubGlobal("fetch", async () => html(head, header));
  expect((await checkPage(url)).issues).toEqual([issue]);
});

it("ignores commented and scripted markup", async () => {
  vi.stubGlobal("fetch", async () =>
    html(
      canonical +
        `<!--${canonical}--><script>const tag='<meta name="robots" content="noindex">'</script>`,
    ),
  );
  expect((await checkPage(url)).issues).toEqual([]);
});

it("reports redirects, non-HTML responses, timeouts and network failures", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValueOnce(Response.redirect(url, 301))
      .mockResolvedValueOnce(new Response(canonical))
      .mockRejectedValueOnce(new DOMException("slow", "TimeoutError"))
      .mockRejectedValueOnce(new Error("offline")),
  );
  expect((await checkPage(url)).issues).toEqual(["HTTP 301"]);
  expect((await checkPage(url)).issues).toContain("Expected HTML");
  expect(await checkPage(url)).toMatchObject({
    status: null,
    issues: ["Timeout"],
  });
  expect(await checkPage(url)).toMatchObject({
    status: null,
    issues: ["Request failed"],
    error: "offline",
  });
});
