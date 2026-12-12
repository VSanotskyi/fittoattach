import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [
    {
      name: "test-photo-size-limit",
      enforce: "pre",
      transform(source, id) {
        // Exercise the private parser without changing the application module.
        if (id.endsWith("/src/app/_localized/photo-tool.tsx")) {
          return `${source}\nexport { getLimitBytes, limitPresets };\n`;
        }
      },
    },
  ],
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
