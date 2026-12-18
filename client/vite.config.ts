import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  cacheDir: mode === "e2e" ? "node_modules/.vite-e2e" : undefined,
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: "serve",
  },
  plugins: [react(), tailwindcss()],
  optimizeDeps: {
    include: ["react-is", "recharts"],
  },
}));
