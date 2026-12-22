import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    // Only the (deprecated) public Supabase values are exposed through
    // `process.env`. Never expose the whole env: it also holds server secrets
    // such as MONGODB_URI and JWT_SECRET. Frontend config uses VITE_* vars.
    define: {
      "process.env": {
        SUPABASE_URL: env.SUPABASE_URL ?? "",
        SUPABASE_KEY: env.SUPABASE_KEY ?? "",
      },
    },
    plugins: [react()],
    server: {
      proxy: {
        // Forward API calls to the Express + MongoDB server in development
        "/api": `http://localhost:${env.PORT || 5050}`,
      },
    },
  };
});
