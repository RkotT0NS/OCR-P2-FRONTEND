import { defineConfig } from "cypress";
import registerCypressPlugin from "@cypress/code-coverage/task";

export default defineConfig({
  e2e: {
    setupNodeEvents(on, config) {
      // Registers the task that collects and merges coverage reports using nyc
      registerCypressPlugin(on, config);
      return config;
    },
    baseUrl: "http://localhost:4200",
  },
});
