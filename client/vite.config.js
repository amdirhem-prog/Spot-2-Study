import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

const API_DIR = fileURLToPath(new URL("../api", import.meta.url));

// The dev server proxies /api to the local Express API and adds the x-api-key header
// itself, so API_KEY (read from api/.env) stays in this Node process and is never
// bundled into browser code. Do not rename it with a VITE_ prefix.
export default defineConfig(({ mode }) => {
  const apiEnv = loadEnv(mode, API_DIR, "");
  const apiKey = process.env.API_KEY || apiEnv.API_KEY;
  const apiUrl = process.env.API_URL || `http://localhost:${apiEnv.PORT || 3001}`;
  if (!apiKey) throw new Error("[config] Missing API_KEY: set it in api/.env");

  return {
    plugins: [react()],
    server: {
      port: 5173,
      strictPort: true,
      proxy: {
        "/api": { target: apiUrl, headers: { "x-api-key": apiKey } },
      },
    },
  };
});
