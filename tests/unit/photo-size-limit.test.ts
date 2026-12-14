import { expect, it, vi } from "vitest";

type LimitUnit = "kb" | "mb";

const { getLimitBytes, limitPresets } = (await vi.importActual(
  "../../src/app/_localized/photo-tool",
)) as {
  getLimitBytes: (limit: {
    preset: string;
    value: string;
    unit: LimitUnit;
  }) => number | undefined;
  limitPresets: number[];
};

it("provides the seven decimal byte presets", () => {
  expect(limitPresets).toEqual([
    2_000_000, 1_900_000, 100_000, 200_000, 500_000, 1_000_000, 5_000_000,
  ]);
  for (const preset of limitPresets) {
    expect(
      getLimitBytes({ preset: String(preset), value: "", unit: "mb" }),
    ).toBe(preset);
  }
});

it.each([
  ["100", "kb", 100_000],
  ["0.1", "mb", 100_000],
  ["1,5", "mb", 1_500_000],
  ["1.5", "mb", 1_500_000],
  ["1.5000009", "mb", 1_500_000],
  ["10", "mb", 10_000_000],
  ["10000", "kb", 10_000_000],
] as const)("converts %s %s to %i bytes", (value, unit, bytes) => {
  expect(getLimitBytes({ preset: "custom", value, unit })).toBe(bytes);
});

it.each([
  ["", "mb"],
  [" ", "mb"],
  ["abc", "mb"],
  ["1,5.0", "mb"],
  ["1e0", "mb"],
  ["-1", "mb"],
  ["99", "kb"],
  ["10000.1", "kb"],
  ["10001", "kb"],
  ["0.0999999", "mb"],
  ["10.0000001", "mb"],
] as const)("rejects %j %s", (value, unit) => {
  expect(getLimitBytes({ preset: "custom", value, unit })).toBeUndefined();
});
