/// <reference types="vitest" />

import { defineConfig } from "vite";
import istanbul from "vite-plugin-istanbul";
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
      // Apply Istanbul plugin only in 'coverage' mode
      mode === "coverage" &&
        istanbul({
          include: "src/**/*.ts", // Target your Angular source files
          exclude: [
            "node_modules",
            "src/**/*.spec.ts",
            "src/**/*.cy.ts",
            "src/test.ts",
          ], // Exclude test and node modules
          extension: [".ts", ".js", ".jsx", ".tsx"],
          cypress: true, // Optimizes instrumentation for Cypress
          requireEnv: false, // Ensures the plugin runs even without specific env vars
          // Note: For newer Angular projects using esbuild, you may need to ensure source maps are correctly handled.
        }),
    ].filter(Boolean), // Filter out the false value if mode !== 'coverage'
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
        "/api/manage": {
          target: "http://localhost:8888",
          secure: false,
        },
        "/api/register": {
          target: "http://localhost:8888",
          secure: false,
        },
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
