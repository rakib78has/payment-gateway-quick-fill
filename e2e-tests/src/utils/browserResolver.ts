import fs from 'fs';
import os from 'os';
import path from 'path';
import { chromium } from '@playwright/test';

/**
 * Resolves a usable Chromium executable path for extension loading.
 * Uses Playwright's exact bundled binary when installed, falling back to the
 * newest locally cached `ms-playwright/chromium-*` binary if needed.
 */
export function resolveChromiumExecutable(): string | undefined {
  const defaultExec = chromium.executablePath();
  if (defaultExec && fs.existsSync(defaultExec)) {
    return defaultExec;
  }

  const cacheRoot =
    process.platform === 'win32'
      ? path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local'), 'ms-playwright')
      : path.join(os.homedir(), '.cache', 'ms-playwright');

  if (!fs.existsSync(cacheRoot)) {
    return undefined;
  }

  const chromiumDirs = fs
    .readdirSync(cacheRoot)
    .filter((name) => /^chromium-\d+$/.test(name))
    .sort((a, b) => Number(b.split('-')[1]) - Number(a.split('-')[1]));

  for (const dir of chromiumDirs) {
    const candidates =
      process.platform === 'win32'
        ? [path.join(cacheRoot, dir, 'chrome-win64', 'chrome.exe'), path.join(cacheRoot, dir, 'chrome-win', 'chrome.exe')]
        : process.platform === 'darwin'
          ? [path.join(cacheRoot, dir, 'chrome-mac', 'Chromium.app', 'Contents', 'MacOS', 'Chromium')]
          : [path.join(cacheRoot, dir, 'chrome-linux', 'chrome')];

    for (const candidate of candidates) {
      if (fs.existsSync(candidate)) {
        return candidate;
      }
    }
  }

  return undefined;
}
