import { exportEdits } from "./blur";
import { decodePhoto } from "./still-photo";
import { defaultMark, renderWatermark, type Mark } from "./watermark";

export type Entry = {
  file: File;
  states: Mark[];
  index: number;
  group?: string;
  time?: number;
};

export function entry(file: File): Entry {
  return { file, states: [defaultMark], index: 0 };
}
export function hasMark(mark: Mark) {
  return !!mark.logo || /[^\s\p{Cf}]/u.test(mark.text);
}
export function edit(item: Entry, mark: Mark, group?: string, time = 0): Entry {
  const current = item.states[item.index];
  if (
    (Object.keys({ ...current, ...mark }) as (keyof Mark)[]).every(
      (k) => current[k] === mark[k],
    )
  )
    return item;
  const replace =
    group && group === item.group && time - (item.time ?? 0) < 800;
  const states = item.states.slice(0, item.index + (replace ? 0 : 1));
  states.push(mark);
  // Keep the original and the most recent edits, never decoded photo snapshots.
  if (states.length > 51) states.splice(1, 1);
  return { file: item.file, states, index: states.length - 1, group, time };
}
export function step(item: Entry, delta: number): Entry {
  const index = item.index + delta;
  if (index < 0 || index >= item.states.length) return item;
  return { ...item, index, group: undefined };
}

export async function readBitmap(
  file: File,
  signal: AbortSignal,
  preview = false,
) {
  signal.throwIfAborted();
  const original = await decodePhoto(file);
  if (typeof original === "string") throw Error("Invalid image");
  const scale = 1280 / Math.max(original.width, original.height);
  if (!signal.aborted && (!preview || scale >= 1)) return original;
  try {
    signal.throwIfAborted();
    return await createImageBitmap(original, {
      resizeWidth: Math.max(1, Math.round(original.width * scale)),
      resizeHeight: Math.max(1, Math.round(original.height * scale)),
    });
  } finally {
    original.close();
  }
}

export async function prepareWatermark(item: Entry, signal: AbortSignal) {
  const mark = item.states[item.index];
  if (!hasMark(mark)) throw Error("Missing watermark");
  const surface = document.createElement("canvas");
  let photo: ImageBitmap | undefined, logo: ImageBitmap | undefined;
  try {
    try {
      photo = await readBitmap(item.file, signal);
      if (mark.logo) logo = await readBitmap(mark.logo, signal);
      signal.throwIfAborted();
      surface.width = photo.width;
      surface.height = photo.height;
      renderWatermark(surface, photo, mark, logo);
    } finally {
      photo?.close();
      logo?.close();
    }
    return await exportEdits(surface, signal);
  } finally {
    surface.width = surface.height = 0;
  }
}
