// Configuración de las pruebas unitarias (Vitest)
import path from "path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  test: {
    // jsdom simula el navegador (localStorage y window)
    environment: "jsdom",
  },
});
