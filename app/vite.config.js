import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      "/api/auth": "http://localhost:8081",
      "/api/customers": "http://localhost:8081",
      "/api/subscriptions": "http://localhost:8081",
      "/api/billing": "http://localhost:8081",
      "/api/images": "http://localhost:8081",
      "/api/batches": "http://localhost:8081",
    },
  },
  define: {
    global: "globalThis",
  },
});
