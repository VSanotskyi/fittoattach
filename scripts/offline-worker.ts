/// <reference lib="webworker" />

type Asset = { size: number; integrity: string };
type Catalog = {
  version: string;
  assets: Record<string, Asset>;
  common: string[];
  packs: Record<string, string[]>;
};
export type OfflineStatus = {
  remaining: Record<string, number>;
  saved: boolean;
};
export type OfflineCommand = {
  locale: string;
  action: "status" | "clear" | "save";
  pack?: string;
};
export type OfflineReply =
  { progress: number } | { failed: boolean; status?: OfflineStatus };

const prefix = "fit-to-attach-offline-";

export function allowedPath(
  request: Request,
  origin: string,
  assets: Catalog["assets"],
) {
  const url = new URL(request.url);
  const path =
    request.mode === "navigate" &&
    !url.pathname.endsWith("/") &&
    !Object.hasOwn(assets, url.pathname)
      ? url.pathname + "/"
      : url.pathname;
  // Query-bearing navigations may fall back only to catalogued static pages.
  if (
    request.method !== "GET" ||
    url.origin !== origin ||
    (url.search && (request.mode !== "navigate" || !path.endsWith("/"))) ||
    url.hash ||
    request.headers.has("range") ||
    request.headers.has("authorization") ||
    !Object.hasOwn(assets, path)
  )
    return;
  return path;
}

export function plan(catalog: Catalog, locale: string, cached: Set<string>) {
  const { common, packs, assets } = catalog;
  if (!Object.hasOwn(packs, locale) || !/^[a-z]{2}$/.test(locale))
    throw Error("Invalid locale");
  const missing: Record<string, string[]> = {};
  const remaining: Record<string, number> = {};
  for (const [key, paths] of Object.entries(packs)) {
    if (key !== locale && key !== "background" && !key.startsWith("ocr-"))
      continue;
    const files = key === locale ? [...common, ...paths] : paths;
    missing[key] = files.filter((path) => !cached.has(path));
    remaining[key] = missing[key].reduce(
      (total, path) => total + assets[path].size,
      0,
    );
  }
  return { missing, status: { remaining, saved: cached.size > 0 } };
}

async function save(
  paths: string[],
  assets: Catalog["assets"],
  cache: Cache,
  port: MessagePort,
) {
  const controller = new AbortController();
  const { signal } = controller;
  port.onmessage = () => controller.abort();
  const total = paths.reduce((sum, path) => sum + assets[path].size, 0);
  let done = 0;
  let cursor = 0;
  async function download() {
    try {
      while (cursor < paths.length) {
        signal.throwIfAborted();
        const path = paths[cursor++];
        const { size, integrity } = assets[path];
        const response = await fetch(path, {
          signal,
          credentials: "omit",
          redirect: "error",
          integrity,
          cache: "no-store",
        });
        if (response.status !== 200)
          throw Error("Offline resource unavailable");
        signal.throwIfAborted();
        await cache.put(path, response);
        done += size;
        port.postMessage({ progress: Math.floor((done * 100) / total) });
      }
    } catch (error) {
      controller.abort();
      throw error;
    }
  }
  // Settle all writes before reporting partial progress or allowing a retry.
  const results = await Promise.allSettled(Array.from({ length: 6 }, download));
  return results.some((result) => result.status === "rejected");
}

export function startOffline(catalog: Catalog) {
  const scope = globalThis as unknown as ServiceWorkerGlobalScope;
  const name = prefix + catalog.version;
  let busy = false;

  scope.addEventListener("activate", (event) => {
    event.waitUntil(
      (async () => {
        for (const previous of await caches.keys()) {
          if (previous.startsWith(prefix) && previous !== name)
            await caches.delete(previous);
        }
        await scope.clients.claim();
      })(),
    );
  });

  scope.addEventListener("fetch", (event) => {
    const request = event.request;
    const path = allowedPath(request, scope.location.origin, catalog.assets);
    if (!path) return;
    const cached = () =>
      caches.match(path, { cacheName: name, ignoreVary: true });
    // Prefer current HTML online. Ordinary requests never write to the cache.
    event.respondWith(
      (async () => {
        if (request.mode !== "navigate")
          return (await cached()) ?? fetch(request);
        try {
          return await fetch(request);
        } catch (error) {
          const fallback = await cached();
          // Keep relative URLs anchored to the canonical page path.
          if (fallback && path !== new URL(request.url).pathname) {
            const url = new URL(request.url);
            url.pathname = path;
            return Response.redirect(url.href, 308);
          }
          if (fallback) return fallback;
          throw error;
        }
      })(),
    );
  });

  async function inspect(locale: string) {
    const cache = await caches.open(name);
    const paths = (await cache.keys()).map(
      (item) => new URL(item.url).pathname,
    );
    return { cache, ...plan(catalog, locale, new Set(paths)) };
  }

  async function handle(
    { locale, action, pack }: OfflineCommand,
    port: MessagePort,
  ) {
    if (busy && action !== "status")
      throw Error("Download already in progress");
    if (action === "status")
      return { status: (await inspect(locale)).status, failed: false };
    busy = true;
    try {
      let failed = false;
      if (action === "clear") await caches.delete(name);
      else if (action === "save" && pack) {
        const { cache, missing } = await inspect(locale);
        if (
          !Object.hasOwn(missing, pack) ||
          (pack !== locale && missing[locale].length)
        ) {
          throw Error("Invalid pack");
        }
        failed = await save(missing[pack], catalog.assets, cache, port);
      } else throw Error("Invalid command");
      return { status: (await inspect(locale)).status, failed };
    } finally {
      busy = false;
    }
  }

  scope.addEventListener("message", (event) => {
    const port = event.ports[0];
    if (!port || event.origin !== scope.location.origin) return;
    event.waitUntil(
      handle(event.data, port)
        .then((reply) => port.postMessage(reply))
        .catch(() => port.postMessage({ failed: true }))
        .finally(() => port.close()),
    );
  });
}
