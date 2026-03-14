import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  base: "/alocasia-companion/",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["manifest-icon-192.png", "manifest-icon-512.png"],
      manifest: {
        name: "Alocasia Companion",
        short_name: "Alocasia",
        description: "4e D&D combat companion for Emma's hybrid druid/seeker",
        theme_color: "#1f3b2d",
        background_color: "#f4f1e8",
        display: "standalone",
        start_url: "/alocasia-companion/",
        icons: [
          {
            src: "manifest-icon-192.png",
            sizes: "192x192",
            type: "image/png"
          },
          {
            src: "manifest-icon-512.png",
            sizes: "512x512",
            type: "image/png"
          }
        ]
      }
    })
  ]
});