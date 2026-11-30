// Browser-Test (Guard-Gate nach dem Build): Die fertige Seite aus dist/ wird ausgeliefert und in Chromium geöffnet.
// Prüft, was statische Gates nicht sehen: Navigation, Pilz-Tür, Mail-Links, alte Adressen, Handybreite,
// Barrierefreiheit hell und dunkel, ohne Fehler in der Konsole (e2e/site.spec.ts).
// Einmalig lokal: npx playwright install chromium
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: 'http://localhost:4321', trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: { command: 'node e2e/serve.ts', url: 'http://localhost:4321', reuseExistingServer: !process.env.CI },
});
