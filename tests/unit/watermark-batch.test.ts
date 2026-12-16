import { it, expect, vi, afterEach } from "vitest";
import {
  edit,
  entry,
  hasMark,
  readBitmap,
  prepareWatermark,
  step,
} from "../../src/lib/image-processing/watermark-batch";
import { defaultMark } from "../../src/lib/image-processing/watermark";
it("groups typing but keeps independent history after copying a mark", () => {
  const file = new File([], "a.jpg");
  const start = entry(file);
  const typed = edit(
    edit(start, { ...defaultMark, text: "A" }, "text", 10),
    { ...defaultMark, text: "AB" },
    "text",
    200,
  );
  expect(typed.states).toHaveLength(2);
  const copy = edit(entry(new File([], "b.jpg")), typed.states[1]);
  expect(hasMark(step(copy, -1).states[0])).toBe(false);
  expect(typed.states[typed.index].text).toBe("AB");
  const later = edit(typed, { ...defaultMark, text: "ABC" }, "text", 2000);
  const changed = edit(
    step(later, -1),
    { ...defaultMark, text: "X" },
    "text",
    2200,
  );
  expect(step(changed, 1)).toBe(changed);
  expect(changed.states.map((m) => m.text)).toEqual(["", "AB", "X"]);
});
it("keeps the original through a bounded series of changes", () => {
  let item = entry(new File([], "image.png"));
  for (let i = 0; i < 70; i++)
    item = edit(item, { ...defaultMark, text: String(i) });
  expect(item.states).toHaveLength(51);
  expect(item.states[0]).toEqual(defaultMark);
  expect(item.states[item.index].text).toBe("69");
  expect(hasMark({ ...defaultMark, text: "  " })).toBe(false);
  expect(hasMark({ ...defaultMark, text: "\u200b" })).toBe(false);
});

const tiny = new File(
  [
    Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
      "base64",
    ),
  ],
  "sample.png",
  { type: "image/png" },
);

afterEach(() => vi.unstubAllGlobals());

it("scales a landscape preview and releases the full resolution bitmap", async () => {
  const full = { width: 2560, height: 1280, close: vi.fn() };
  const preview = { width: 1280, height: 640 };
  const decode = vi
    .fn()
    .mockResolvedValueOnce(full)
    .mockResolvedValueOnce(preview);
  vi.stubGlobal("createImageBitmap", decode);
  expect(await readBitmap(tiny, new AbortController().signal, true)).toBe(
    preview,
  );
  expect(decode).toHaveBeenLastCalledWith(full, {
    resizeWidth: 1280,
    resizeHeight: 640,
  });
  expect(full.close).toHaveBeenCalledOnce();
});

it("discards late photo decodes on cancellation", async () => {
  const controller = new AbortController();
  const close = vi.fn();
  vi.stubGlobal("createImageBitmap", async () => {
    controller.abort();
    return { width: 800, height: 500, close };
  });
  await expect(readBitmap(tiny, controller.signal)).rejects.toMatchObject({
    name: "AbortError",
  });
  expect(close).toHaveBeenCalledOnce();
});

it("releases both inputs and canvas storage when a watermark cannot be rendered", async () => {
  const photo = { width: 320, height: 200, close: vi.fn() };
  const logo = { width: 10, height: 10, close: vi.fn() };
  const surface = { width: 0, height: 0, getContext: () => null };
  vi.stubGlobal(
    "createImageBitmap",
    vi.fn().mockResolvedValueOnce(photo).mockResolvedValueOnce(logo),
  );
  vi.stubGlobal("document", { createElement: () => surface });
  const signal = new AbortController().signal;
  await expect(prepareWatermark(entry(tiny), signal)).rejects.toThrow(
    "Missing watermark",
  );
  const item = edit(entry(tiny), { ...defaultMark, logo: tiny });
  await expect(prepareWatermark(item, signal)).rejects.toThrow(
    "Canvas unavailable",
  );
  expect(photo.close).toHaveBeenCalledOnce();
  expect(logo.close).toHaveBeenCalledOnce();
  expect([surface.width, surface.height]).toEqual([0, 0]);
});
