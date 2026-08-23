import { defineConfig } from '@playwright/test';
import { config as loadEnv } from 'dotenv';
import path from 'node:path';

loadEnv({ path: path.resolve(__dirname, '.env'), quiet: true });
loadEnv({ path: path.resolve(__dirname, '.env.local'), override: true, quiet: true });

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: process.env.API_BASE_URL ?? 'https://awesome.byst.re',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'api',
      use: {
        browserName: 'chromium',
      },
    },
  ],
});
