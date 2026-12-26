import { defineConfig, devices } from '@playwright/test';

const { viewport, ...phone } = devices['Pixel 7'];

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  timeout: 90_000,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  // En las sesiones en la nube caben cuatro a la vez. Las máquinas de GitHub se saturan con más de dos: allí se reparten entre varias.
  workers: process.env.CI ? 2 : 4,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { ...phone, locale: 'es-ES', baseURL: 'http://localhost:4173/',
    // Cada prueba, con lo recién compilado. Lo guardado en el móvil se prueba en `instalada.spec.ts`.
    serviceWorkers: 'block', screenshot: 'only-on-failure' },
  projects: [
    { name: 'vertical', use: { viewport } },
    { name: 'horizontal', use: { viewport: { width: viewport.height, height: viewport.width } } },
  ],
  // Se prueba la versión compilada, la misma que se publica.
  webServer: { command: 'npm run build && npm run preview', url: 'http://localhost:4173/', reuseExistingServer: !process.env.CI },
});
