import { defineConfig } from "vite";
import angular from "@analogjs/vite-plugin-angular";

export default defineConfig(({ mode }) => ({
  plugins: [
    angular({
      workspaceRoot: "src/main.ts",
      // Your main Angular entry file, typically 'src/main.ts'
      tsconfig: "tsconfig.app.json",
      jit: true, // Use JIT or AOT based on your project needs
    }),
  ],
  // Configure the development server
  server: {
    port: 4200,
  },
  // Define where the production build outputs
  build: {
    outDir: "dist",
  },
}));
