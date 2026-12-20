import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig(({ mode }) => ({
  cacheDir: mode === "e2e" ? "node_modules/.vite-e2e" : undefined,
  devtools: {
    apply: "serve",
  },
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      "/api": {
        target: mode === "e2e" ? "http://127.0.0.1:5185" : "http://localhost:5000",
        changeOrigin: false,
      },
    },
  },
  optimizeDeps: {
    include: ["react-is", "recharts"],
  },
}));

