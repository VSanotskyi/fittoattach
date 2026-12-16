import { it, expect } from "vitest";
import {
  edit,
  entry,
  hasMark,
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
