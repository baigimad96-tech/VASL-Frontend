import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [react()],
    server: {
      proxy: {
        "/api": {
          target: env.VITE_DJANGO_URL || "https://vasl-backend-1.onrender.com",
          changeOrigin: true,
        },
      },
    },
  };
});
