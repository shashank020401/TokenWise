import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    name: "TokenWise Backend",

    environment: "node",

    include: [
      "tests/unit/**/*.test.ts",
      "tests/integration/**/*.test.ts",
    ],

    exclude: [
      "node_modules/**",
      "dist/**",
      "coverage/**",
    ],

    globals: false,

    clearMocks: true,
    restoreMocks: true,

    testTimeout: 15000,
    hookTimeout: 15000,

    reporters: ["default"],

    coverage: {
      provider: "v8",

      reporter: [
        "text",
        "html",
        "lcov",
      ],

      include: [
        "src/engine/**/*.ts",
        "src/schemas/**/*.ts",
        "src/utils/**/*.ts",
      ],

      exclude: [
        "**/index.ts",
        "**/*.d.ts",
        "src/generated/**",
      ],
    },
  },
});