import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/unit/**/*.test.ts"],
    coverage: {
      provider: "v8",
      include: ["app/_localized/locales.ts", "lib/image-processing/**/*.ts"],
      reporter: ["text", "html", "lcov"],
    },
  },
});
