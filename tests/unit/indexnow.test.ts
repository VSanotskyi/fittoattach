import { readFileSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { notify, publishedUrls } from "../../scripts/indexnow.mjs";

const date = "2026-12-15";
const url = "https://fittoattach.com/de/";
const entry = `<url><loc>${url}</loc><lastmod>${date}</lastmod></url>`;
const xml = `<urlset>${entry}${entry}${entry.replace(date, "2026-12-14").replace("/de/", "/es/")}</urlset>`;

afterEach(() => vi.unstubAllGlobals());

it("filters and deduplicates canonical URLs by publication day", () => {
  expect(publishedUrls(xml, date)).toEqual([url]);
  expect(
    publishedUrls(`<?xml version="1.0" encoding="UTF-8"?>\n${xml}`, date),
  ).toEqual([url]);
  expect(() => publishedUrls(xml.replace("<urlset>", ""), date)).toThrow();
  expect(() =>
    publishedUrls(xml.replace(entry, entry + "</urlset>"), date),
  ).toThrow();
  expect(() => publishedUrls(xml, "2026-02-30")).toThrow();
  expect(() => publishedUrls("<urlset></urlset>", date)).toThrow();
  expect(() =>
    publishedUrls(xml.replace(url, "https://fittoattach.com.example/"), date),
  ).toThrow();
});

it("skips submissions for dry runs and days without changes", async () => {
  const request = vi.fn().mockImplementation(async () => new Response(xml));
  vi.stubGlobal("fetch", request);
  await notify(date);
  await notify("2026-12-13", true);
  expect(request).toHaveBeenCalledTimes(2);
  expect(request.mock.calls.map((call) => call[0])).toEqual(
    Array(2).fill("https://fittoattach.com/sitemap.xml"),
  );
});

it("stops before submission if the published key is wrong", async () => {
  const request = vi
    .fn()
    .mockResolvedValueOnce(new Response(xml))
    .mockResolvedValueOnce(new Response("wrong"));
  vi.stubGlobal("fetch", request);
  await expect(notify(date, true)).rejects.toThrow(/key mismatch/);
  expect(request).toHaveBeenCalledTimes(2);
});

it.each([200, 202, 429])(
  "checks the exported key and handles IndexNow %i",
  async (status) => {
    const request = vi
      .fn()
      .mockResolvedValueOnce(new Response(xml))
      .mockImplementationOnce((location: string) => {
        const filename = new URL(location).pathname;
        return new Response(readFileSync("public" + filename, "utf8"));
      })
      .mockResolvedValueOnce(new Response(null, { status }));
    vi.stubGlobal("fetch", request);
    if (status === 429) await expect(notify(date, true)).rejects.toThrow(/429/);
    else await notify(date, true);
    const [endpoint, options] = request.mock.calls[2];
    expect(endpoint).toBe("https://api.indexnow.org/indexnow");
    expect(options.method).toBe("POST");
    const body = JSON.parse(options.body);
    expect(body).toEqual({
      host: "fittoattach.com",
      key: expect.stringMatching(/^[a-f0-9]{32}$/),
      urlList: [url],
    });
    expect(request.mock.calls[1][0]).toBe(
      `https://fittoattach.com/${body.key}.txt`,
    );
  },
);
