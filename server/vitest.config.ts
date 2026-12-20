import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    name: "TokenWise Backend",

    environment: "node",

    include: [
      "src/**/*.test.ts",
      "tests/unit/**/*.test.ts",
      "tests/integration/**/*.test.ts",
    ],

    exclude: [
      "node_modules/**",
      "dist/**",
      "coverage/**",
      "src/generated/**",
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
        "src/middlewares/**/*.ts",
        "src/services/**/*.ts",
      ],

      exclude: [
        "**/index.ts",
        "**/*.d.ts",
        "**/*.test.ts",
        "**/tests/**",
        "src/generated/**",
      ],
    },
  },
});