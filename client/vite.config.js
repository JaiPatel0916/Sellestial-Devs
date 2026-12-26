import { createHash } from "node:crypto";

import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const adminSegment = (env.VITE_ADMIN_ROUTE_SEGMENT || "").trim().replace(/^\/+|\/+$/g, "");

  return {
    plugins: [react()],
    // Only a hash of the admin path is shipped, so the address cannot be read from the bundle.
    define: {
      __ADMIN_ROUTE_HASH__: JSON.stringify(
        adminSegment ? createHash("sha256").update(adminSegment).digest("hex") : ""
      ),
    },
    resolve: {
      alias: {
        "@": "/src",
      },
    },
    server: {
      proxy: {
        "/api": "http://localhost:5000",
      },
    },
    preview: {
      proxy: {
        "/api": "http://localhost:5000",
      },
    },
    build: {
      target: "es2020",
      cssCodeSplit: true,
      // three.js is large by nature; it is loaded lazily and only where the 3D scene renders.
      chunkSizeWarningLimit: 700,
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: ["react", "react-dom", "react-router-dom"],
            motion: ["framer-motion"],
            smooth: ["lenis"],
          },
        },
      },
    },
  };
});
