import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const backendUrl = "http://localhost:5000";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      "/api": { target: backendUrl, changeOrigin: true },
      "/admin/api": { target: backendUrl, changeOrigin: true },
      "/contact": { target: backendUrl, changeOrigin: true },
      "/report": { target: backendUrl, changeOrigin: true },
      "/self-defence": { target: backendUrl, changeOrigin: true },
      "/save-sos": { target: backendUrl, changeOrigin: true },
      "/send-sos": { target: backendUrl, changeOrigin: true },
      "/signup": { target: backendUrl, changeOrigin: true },
      "/login": { target: backendUrl, changeOrigin: true },
      "/socket.io": { target: backendUrl, ws: true, changeOrigin: true },
    },
  },
});
