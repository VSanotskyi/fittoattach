import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { tsconfigPaths: true },
  optimizeDeps: { include: ["pdf-lib"] },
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
    projects: [
      {
        extends: true,
        // Match the App Router's next/dynamic resolution during static rendering.
        resolve: {
          alias: { "next/dynamic": "next/dist/shared/lib/app-dynamic" },
        },
        test: { name: "node", include: ["tests/unit/**/*.test.ts"] },
      },
      {
        extends: true,
        test: {
          name: "components",
          expect: { poll: { timeout: 5000 } },
          testTimeout: 10000,
          include: ["tests/unit/**/*.test.tsx"],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: "chromium" }],
            screenshotFailures: false,
          },
        },
      },
    ],
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      thresholds: {
        lines: 70,
        branches: 60,
        statements: 70,
        functions: 65,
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
