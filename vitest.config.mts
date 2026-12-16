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
      include: ["src/**/*.{ts,tsx}"],
      thresholds: {
        lines: 59,
        branches: 45,
        statements: 56,
        functions: 46,
        "src/lib/**/*.ts": {
          lines: 92,
          branches: 81,
          statements: 88,
          functions: 94,
        },
      },
      reporter: ["text", "html", "lcov", "json-summary"],
    },
  },
});
