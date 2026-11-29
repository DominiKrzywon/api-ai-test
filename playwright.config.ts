import { defineConfig } from '@playwright/test';
import { config as loadEnv } from 'dotenv';
import path from 'node:path';

loadEnv({ path: path.resolve(__dirname, '.env'), quiet: true });
loadEnv({ path: path.resolve(__dirname, '.env.local'), override: true, quiet: true });

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 2,
  reporter: 'list',
  use: {
    baseURL: process.env.API_BASE_URL ?? 'https://awesome.byst.re',
    extraHTTPHeaders: {
      Accept: 'application/json',
    },
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'api',
      testIgnore: '**/tests/admin/**',
    },
    {
      name: 'admin',
      testDir: './tests/admin',
      use: {
        baseURL: process.env.ADMIN_API_BASE_URL ?? 'https://aitesters.byst.re',
        trace: 'off',
      },
    },
  ],
});
