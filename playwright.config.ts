import { defineConfig } from '@playwright/test';
import { normalizeBasePath } from './basePath';

const serverOrigin = 'http://127.0.0.1:4173';
const basePath = normalizeBasePath(process.env.APP_BASE_PATH);
const baseURL = `${serverOrigin}${basePath}`;

export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  expect: { timeout: 7_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL,
    trace: 'retain-on-failure',
    serviceWorkers: 'allow',
  },
  projects: [
    {
      name: 'mobile-360x800',
      use: {
        browserName: 'chromium',
        viewport: { width: 360, height: 800 },
        hasTouch: true,
      },
    },
    {
      name: 'desktop-1280x800',
      use: {
        browserName: 'chromium',
        viewport: { width: 1280, height: 800 },
      },
    },
  ],
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
