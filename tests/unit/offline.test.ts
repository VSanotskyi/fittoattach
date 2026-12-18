import { afterEach, describe, expect, it, vi } from "vitest";
import { allowedPath, plan } from "../../scripts/offline-worker";
import { requestOffline } from "../../src/app/_localized/offline-client";

const origin = "https://example.org";
const catalog = {
  version: "v1",
  assets: Object.fromEntries(
    ["/", "/uk/", "/app.js", "/background", "/eng", "/ukr"].map((path) => [
      path,
      { size: 10, integrity: "sha256-test" },
    ]),
  ),
  common: ["/app.js"],
  packs: {
    en: ["/"],
    uk: ["/uk/"],
    background: ["/background"],
    "ocr-en": ["/eng"],
    "ocr-uk": ["/ukr", "/eng"],
  },
};

describe("offline allowlist", () => {
  it("limits requests to catalogued, uncredentialed same-origin GET paths", () => {
    const path = (url: string, init?: RequestInit) =>
      allowedPath(new Request(url, init), origin, catalog.assets);
    expect(path(origin + "/app.js")).toBe("/app.js");
    expect(path(origin + "/uk/")).toBe("/uk/");
    for (const url of [
      origin + "/uk",
      origin + "/app.js?name=test",
      origin + "/app.js#note",
      origin + "/other",
      "https://another.example.org/app.js",
      "blob:" + origin + "/app.js",
    ])
      expect(path(url)).toBeUndefined();
    expect(path(origin, { method: "POST" })).toBeUndefined();
    expect(path(origin, { headers: { range: "bytes=0-10" } })).toBeUndefined();
    expect(
      path(origin, { headers: { authorization: "synthetic" } }),
    ).toBeUndefined();
    const navigation = new Request(origin + "/uk/?utm_source=bookmark");
    Object.defineProperty(navigation, "mode", { value: "navigate" });
    expect(allowedPath(navigation, origin, catalog.assets)).toBe("/uk/");
    const slashless = new Request(origin + "/uk?utm_source=bookmark");
    Object.defineProperty(slashless, "mode", { value: "navigate" });
    expect(allowedPath(slashless, origin, catalog.assets)).toBe("/uk/");
    const asset = new Request(origin + "/app.js?name=test");
    Object.defineProperty(asset, "mode", { value: "navigate" });
    expect(allowedPath(asset, origin, catalog.assets)).toBeUndefined();
    const unknown = new Request(origin + "/other/?name=test");
    Object.defineProperty(unknown, "mode", { value: "navigate" });
    expect(allowedPath(unknown, origin, catalog.assets)).toBeUndefined();
    const restricted = new Request(origin + "/uk/?name=test", {
      headers: { authorization: "synthetic" },
    });
    Object.defineProperty(restricted, "mode", { value: "navigate" });
    expect(allowedPath(restricted, origin, catalog.assets)).toBeUndefined();
    expect(path(origin + "/uk/?name=test")).toBeUndefined();
  });

  it("counts only missing bytes for this locale and selected OCR dependencies", () => {
    const empty = plan(catalog, "uk", new Set());
    expect(empty.status).toEqual({
      saved: false,
      remaining: { uk: 20, background: 10, "ocr-en": 10, "ocr-uk": 20 },
    });
    const cached = new Set(["/uk/", "/eng"]);
    expect(plan(catalog, "uk", cached).missing).toEqual({
      uk: ["/app.js"],
      background: ["/background"],
      "ocr-en": [],
      "ocr-uk": ["/ukr"],
    });
    cached.add("/app.js");
    cached.add("/ukr");
    expect(plan(catalog, "uk", cached).status).toEqual({
      saved: true,
      remaining: { uk: 0, background: 10, "ocr-en": 0, "ocr-uk": 0 },
    });
    expect(plan(catalog, "en", cached).status.remaining.en).toBe(10);
    for (const invalid of ["background", "ocr-en", "toString", "xx"]) {
      expect(() => plan(catalog, invalid, cached)).toThrow("Invalid locale");
    }
  });
});

describe("offline worker messages", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });
  const command = { action: "status", locale: "uk" } as const;
  function service(getRegistration: () => Promise<unknown>) {
    vi.stubGlobal("location", { origin });
    vi.stubGlobal("navigator", { serviceWorker: { getRegistration } });
  }
  it("reads a running worker without another network registration and releases the channel", async () => {
    const worker = {
      scriptURL: origin + "/sw.js",
      postMessage(data: unknown, [port]: MessagePort[]) {
        expect(data).toEqual(command);
        port.postMessage({ progress: 40 });
        port.postMessage({
          failed: false,
          status: { saved: true, remaining: { uk: 0 } },
        });
        port.close();
      },
    };
    service(async () => ({ active: worker }));
    const progress = vi.fn();
    const response = await requestOffline(
      command,
      new AbortController().signal,
      progress,
    );
    expect(progress).toHaveBeenCalledWith(40);
    expect(response.status?.remaining.uk).toBe(0);
  });
  it("releases pending registrations when the panel closes", async () => {
    vi.useFakeTimers();
    const registration = Promise.withResolvers<unknown>();
    service(() => registration.promise);
    const controller = new AbortController();
    const task = requestOffline(command, controller.signal, vi.fn());
    controller.abort();
    await expect(task).rejects.toMatchObject({ name: "AbortError" });
    expect(vi.getTimerCount()).toBe(0);
    const postMessage = vi.fn();
    registration.resolve({
      active: { scriptURL: origin + "/sw.js", postMessage },
    });
    await vi.advanceTimersByTimeAsync(1);
    expect(postMessage).not.toHaveBeenCalled();
  });
  it("does not dispatch stale commands after a timeout", async () => {
    vi.useFakeTimers();
    const registration = Promise.withResolvers<unknown>();
    const postMessage = vi.fn();
    service(() => registration.promise);
    const result = requestOffline(
      command,
      new AbortController().signal,
      vi.fn(),
    );
    const failure = expect(result).rejects.toThrow("timeout");
    await vi.advanceTimersByTimeAsync(120000);
    await failure;
    registration.resolve({
      active: { scriptURL: origin + "/sw.js", postMessage },
    });
    await vi.advanceTimersByTimeAsync(1);
    expect(postMessage).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });
});
