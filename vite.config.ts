import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig({
  server: {
    // All interfaces (IPv4 + IPv6): lets you open the dev site from a phone on the same Wi-Fi.
    host: true,
    port: 8080,
    strictPort: false,
    proxy: {
      // Forward API calls to the backend to avoid CORS during local development.
      "/api": {
        target: process.env.VITE_API_URL || "http://localhost:5001",
        changeOrigin: true,
        secure: false,
        configure: (proxy) => {
          proxy.on("proxyReq", (proxyReq) => {
            // Backend CORS can reject "http://localhost:8081" if the origin isn't allowlisted.
            // For proxied local calls we intentionally remove Origin so backend treats it as same-site.
            proxyReq.removeHeader("Origin");
            proxyReq.removeHeader("origin");
          });
        },
      },
      "/uploads": {
        target: process.env.VITE_API_URL || "http://localhost:5001",
        changeOrigin: true,
        secure: false,
        configure: (proxy) => {
          proxy.on("proxyReq", (proxyReq) => {
            proxyReq.removeHeader("Origin");
            proxyReq.removeHeader("origin");
          });
        },
      },
    },
    hmr: {
      overlay: false,
    },
  },
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Long-lived vendor chunks: they change rarely, so returning visitors keep them cached.
        manualChunks: {
          react: ["react", "react-dom", "react-router-dom"],
          motion: ["framer-motion"],
          query: ["@tanstack/react-query"],
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
