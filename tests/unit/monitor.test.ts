import { afterEach, expect, it, vi } from "vitest";
import { checkPage, monitor, productionUrls } from "../../scripts/monitor.mjs";

const url = "https://fittoattach.com/fr/convertir-heic-en-jpg/";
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

it("records a 500 with its Cloudflare ID and still checks all 120 pages exactly once", async () => {
  const request = vi.fn(async (target: string) => {
    if (target === url)
      return new Response("server error", {
        status: 500,
        headers: { "CF-Ray": "example-CDG", "CF-Cache-Status": "MISS" },
      });
    return html(`<link rel="canonical" href="${target}">`);
  });
  vi.stubGlobal("fetch", request);
  const results = await monitor();
  expect(results).toHaveLength(120);
  expect(new Set(productionUrls).size).toBe(120);
  expect(request.mock.calls.map(([target]) => target)).toEqual(productionUrls);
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
