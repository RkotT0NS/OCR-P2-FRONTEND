# Migrate from std angular setup to analogjs


Transitioning an existing application built with the **traditional Angular CLI** (using Webpack) to a **Vite setup** requires careful migration, as you are swapping the core build toolchain.

The recommended and most robust way to achieve this today is by adopting **Analog**, a meta-framework that seamlessly integrates Angular with Vite.

Here is a step-by-step guide to migrating a standard Angular application to a Vite-based structure using Analog.

## 1\. 📦 Initial Setup & Dependencies

First, you need to remove the old build dependencies and install the new ones.

1.  **Remove Angular CLI Build Dependencies:**
    Delete or comment out the default Angular build dependencies in your `package.json` that are now obsolete:

      * `@angular-devkit/build-angular`
      * `@angular/cli` 
    ```bash
    npm uninstall @angular-devkit/build-angular @angular/cli
    ```
      
    You will keep a local version of `ng` for schematic use, but the core build process changes. Or you can use `@analogjs/cli` for a more streamlined experience and rely on `npx @angular/cli@19.2.16 --version` for legacy Angular CLI versions.
2.  **Install Analog and nx migration Dependencies:**
    Install the necessary packages for Analog and Vite.

    ```bash
    npm i -D @analogjs/platform @nx/devkit
    ```
    run `npm run ng -- generate @analogjs/platform:migrate --project "$(jq -r .name package.json)"`

## 2\. ⚙️ Configuration Files

You need to create or update the configuration files for Vite and Analog.

### A. Create `vite.config.ts`

This file replaces much of the configuration previously managed by `angular.json` and internal Webpack files.

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import { angular } from '@analogjs/vite-plugin-angular';

export default defineConfig(({ mode }) => ({
  plugins: [
    angular({
      // Your main Angular entry file, typically 'src/main.ts'
      tsConfig: 'tsconfig.app.json',
      jit: true, // Use JIT or AOT based on your project needs
    }),
  ],
  // Configure the development server
  server: {
    port: 4200,
  },
  // Define where the production build outputs
  build: {
    outDir: 'dist',
  },
}));
```

### B. Simplify `tsconfig.json`

Vite often requires a simpler `tsconfig.json` structure, especially around module resolution. Ensure your configuration is compatible with modern module standards.

  * Set `"module"` to `"ESNext"` or `"ES2022"`.
  * Set `"moduleResolution"` to `"bundler"`.

### C. Update `package.json` Scripts

Replace your old Angular CLI scripts with Vite commands.

```json
"scripts": {
  "start": "vite",
  "build": "vite build",
  "serve": "vite preview",
  "test:unit": "vitest", // If using Vitest for unit tests
  "test:e2e": "cypress run" // Run your E2E suite
}
```

## 3\. 📝 Application Code Changes

Modern Angular applications built with Vite are often set up for **Standalone Components** and **Bootstrap Application** methods.

### A. Update `main.ts`

If you are not already using a standalone setup, you must migrate your application bootstrap.

**Old (`main.ts`):**

```typescript
// Old Webpack/NgModule approach
platformBrowserDynamic().bootstrapModule(AppModule)
  .catch(err => console.error(err));
```

**New (`main.ts` for Vite/Standalone):**

```typescript
// New Vite/Standalone approach
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';

bootstrapApplication(AppComponent, appConfig)
  .catch((err) => console.error(err));
```

### B. Create `app.config.ts`

If migrating to standalone, you need to consolidate all module imports (like `RouterModule`, `HttpClientModule`, etc.) into an application configuration file.

```typescript
// src/app/app.config.ts
import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient()
    // Add other providers/functionality here (e.g., provideStore, provideAnimations)
  ]
};
```

## 4\. 🧹 Final Checks

1.  **Assets:** Ensure your assets (images, fonts) in the `public` folder are correctly referenced. Vite uses a flat `public` folder that maps to the root path `/`.
2.  **Environment Variables:** If you were using `environments/` files, you'll need to update how they are handled, as Vite uses **`import.meta.env`** for environment variables.
3.  **Third-Party Libraries:** Some libraries that heavily relied on Webpack's build environment might need configuration adjustments or alternatives.

Once these steps are complete, you can run your application using **`npm start`** (which runs `vite`) to start the development server.
