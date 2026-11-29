import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export interface TestEnvConfig {
  extensionPath: string;
  headless: boolean;
  slowMo: number;
  isCI: boolean;
  timeoutMs: number;
}

/**
 * Resolves runtime configuration for Playwright E2E tests.
 * Uses process.argv to detect `--headed` flag cross-platform alongside `.env` variables.
 */
export const envConfig: TestEnvConfig = {
  extensionPath: path.resolve(__dirname, '../../../'),
  headless: process.argv.includes('--headed')
    ? false
    : process.env.HEADLESS !== 'false',
  slowMo: Number(process.env.SLOW_MO || 0),
  isCI: process.env.CI === 'true',
  timeoutMs: Number(process.env.TEST_TIMEOUT_MS || 30000),
};
