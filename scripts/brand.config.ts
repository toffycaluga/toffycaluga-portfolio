import { defineConfig } from '@playwright/test';

// npm run brand: genera las imágenes Open Graph y los iconos en public/.
export default defineConfig({ testDir: '.', testMatch: 'brand.ts', reporter: 'list' });
