import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["logo-laahu.png", "icons/icon-192.svg", "icons/icon-512.svg"],
      manifest: {
        name: "LAAHU Anatomia 3D",
        short_name: "LAAHU 3D",
        description:
          "Atlas anatômico 3D interativo da Liga Acadêmica (LAAHU), organizado pela PED da faculdade com suporte a casos clínicos por IA.",
        theme_color: "#110c0d",
        background_color: "#110c0d",
        display: "standalone",
        orientation: "any",
        start_url: "/",
        icons: [
          {
            src: "icons/icon-192.svg",
            sizes: "192x192",
            type: "image/svg+xml",
            purpose: "any maskable"
          },
          {
            src: "icons/icon-512.svg",
            sizes: "512x512",
            type: "image/svg+xml",
            purpose: "any maskable"
          }
        ]
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 30 * 1024 * 1024,
        globPatterns: ["**/*.{js,css,html,svg,json,glb,wasm}"],
        globIgnores: ["**/human_anatomy_female.glb"],
        runtimeCaching: [
          {
            urlPattern: /\/models\/human_anatomy_female\.glb$/i,
            handler: "CacheFirst",
            options: {
              cacheName: "laahu-female-model-on-demand",
              expiration: {
                maxEntries: 2,
                maxAgeSeconds: 60 * 60 * 24 * 30
              }
            }
          }
        ]
      }
    })
  ]
});
