import { defineConfig } from '@playwright/test';
import { envConfig } from './src/config/env';

/**
 * Industry-standard Playwright configuration for TypeScript POM E2E testing.
 * Uses workers: 1 for extension persistent context stability while preserving
 * full HTML/list/junit reporting, traces, screenshots, and videos on failure.
 */
export default defineConfig({
  testDir: './tests',
  timeout: envConfig.timeoutMs,
  expect: {
    timeout: 8000,
  },
  fullyParallel: false,
  forbidOnly: envConfig.isCI,
  retries: envConfig.isCI ? 2 : 1,
  workers: 1,
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['junit', { outputFile: 'test-results/junit-report.xml' }],
  ],
  use: {
    actionTimeout: 10000,
    navigationTimeout: 15000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    viewport: { width: 1280, height: 800 },
  },
  projects: [
    {
      name: 'chromium-extension',
      testMatch: /.*\.spec\.ts/,
    },
  ],
  outputDir: 'test-results/artifacts',
});
