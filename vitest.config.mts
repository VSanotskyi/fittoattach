import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/unit/**/*.test.ts"],
    coverage: {
      provider: "v8",
      include: [
        "src/app/_localized/locales.ts",
        "src/lib/image-processing/**/*.ts",
      ],
      reporter: ["text", "html", "lcov"],
    },
  },
});
