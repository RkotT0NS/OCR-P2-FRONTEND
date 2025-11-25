/// <reference types="vitest" />

import { defineConfig } from "vite";
import analog from "@analogjs/platform";

import viteTsConfigPaths from "vite-tsconfig-paths";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  return {
    root: __dirname,
    cacheDir: "./node_modules/.vite",
    build: {
      outDir: "./dist/./client",
      reportCompressedSize: true,
      target: ["es2020"],
    },
    plugins: [
      analog({
        // prevents interception of /api/* routes
        apiPrefix: "nitro",
        ssr: false,
        static: true,
        prerender: {
          routes: [],
        },
      }),

      viteTsConfigPaths(),
    ],
    server: {
      port: 4200,
      fs: {
        allow: ["."],
      },
      proxy: {
        // "/api": {
        //   target: "http://localhost:3000",
        //   changeOrigin: true,
        //   rewrite: (path) => path.replace(/^\/api/, ""),
        // },
        "/api/login": {
          target: "http://localhost:8888",
          secure: false,
        },
        "/users": {
          target: "http://localhost:8888",
          secure: false,
        },
        "/user": {
          target: "http://localhost:8888",
          secure: false,
        },
        "/me": {
          target: "http://localhost:8888",
          secure: false,
        },
      },
    },
    test: {
      globals: true,
      environment: "jsdom",
      setupFiles: ["src/test-setup.ts"],
      include: ["**/*.spec.ts"],
      reporters: ["default"],
    },
    define: {
      "import.meta.vitest": mode !== "production",
    },
  };
});
