import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  server: {
    fs: { allow: [".."] }, // lets it read the extension's list of categories
    // while developing, pass /api requests on to Caddy
    proxy: { "/api": { target: "http://localhost", headers: { origin: "http://localhost" } } },
  },
});