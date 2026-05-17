import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const watsonxUrl = env.VITE_WATSONX_URL?.replace(/\/$/, "");

  return {
    plugins: [react()],
    server: {
      proxy: {
        "/api/ibm-iam": {
          target: "https://iam.cloud.ibm.com",
          changeOrigin: true,
          secure: true,
          rewrite: (path) => path.replace(/^\/api\/ibm-iam/, ""),
        },
        "/api/watsonx": {
          target: watsonxUrl,
          changeOrigin: true,
          secure: true,
          rewrite: (path) => path.replace(/^\/api\/watsonx/, ""),
        },
      },
    },
  };
});
