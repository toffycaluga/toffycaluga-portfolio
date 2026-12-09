import { defineConfig } from '@playwright/test';

// BROWSER=firefox o BROWSER=webkit repite todo en otro motor. WebKit no equivale a Safari real.
const browserName = (process.env.BROWSER ?? 'chromium') as 'chromium' | 'firefox' | 'webkit';

// BASE_URL prueba un despliegue en lugar de la compilación local. VERCEL_BYPASS abre los que están protegidos.
// El formulario siempre se simula: estas pruebas no envían correos.
const { BASE_URL, VERCEL_BYPASS } = process.env;
const extraHTTPHeaders = BASE_URL ? { 'x-vercel-skip-toolbar': '1', ...(VERCEL_BYPASS && { 'x-vercel-protection-bypass': VERCEL_BYPASS }) } : {};

const size = (width: number, height: number) => ({ viewport: { width, height } });

export default defineConfig({
  testDir: 'tests/e2e',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: { baseURL: BASE_URL ?? 'http://localhost:4321', browserName, extraHTTPHeaders },
  projects: [
    { name: 'movil', use: { ...size(390, 844), hasTouch: true } },
    { name: 'tablet', use: size(820, 1180) },
    { name: 'escritorio', use: size(1440, 900) },
  ],
  // Se prueba el resultado del build, no el servidor de desarrollo.
  webServer: BASE_URL ? undefined : { command: 'npm run build && npm run serve', url: 'http://localhost:4321/es/', reuseExistingServer: !process.env.CI },
});
