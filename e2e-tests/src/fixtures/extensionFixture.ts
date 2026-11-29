import { BrowserContext, chromium, test as base } from '@playwright/test';
import { envConfig } from '@config/env';
import { ROOT_DIR } from '@data/testData';
import { CheckoutPage } from '@pages/CheckoutPage';
import { ExtensionPopupPage } from '@pages/ExtensionPopupPage';
import { resolveChromiumExecutable } from '@utils/browserResolver';
import { startLocalServer } from '@utils/localServer';

export interface ExtensionWorkerFixtures {
  baseUrl: string;
}

export interface ExtensionTestFixtures {
  context: BrowserContext;
  extensionId: string;
  checkoutPage: CheckoutPage;
  popupPage: ExtensionPopupPage;
}

/**
 * Custom Playwright Test fixture with Page Object injection and isolated persistent
 * Chromium browser context loaded with the unpacked Payment Gateway Quick-Fill extension.
 */
export const test = base.extend<ExtensionTestFixtures, ExtensionWorkerFixtures>({
  baseUrl: [
    async ({}, use) => {
      const server = await startLocalServer(ROOT_DIR);
      await use(server.baseUrl);
      await server.close();
    },
    { scope: 'worker' },
  ],

  context: async ({}, use) => {
    const launchArgs = [
      `--disable-extensions-except=${envConfig.extensionPath}`,
      `--load-extension=${envConfig.extensionPath}`,
      '--no-first-run',
      '--no-default-browser-check',
    ];

    if (envConfig.headless) {
      launchArgs.unshift('--headless=new');
    }

    const executablePath = resolveChromiumExecutable();

    const context = await chromium.launchPersistentContext('', {
      headless: false, // Required by Chromium to load extensions; --headless=new provides headless execution
      executablePath,
      slowMo: envConfig.slowMo,
      args: launchArgs,
    });

    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await use(context);
    await context.close();
  },

  extensionId: async ({ context }, use) => {
    let [serviceWorker] = context.serviceWorkers();
    if (!serviceWorker) {
      serviceWorker = await context.waitForEvent('serviceworker');
    }
    const extensionId = serviceWorker.url().split('/')[2];
    await use(extensionId);
  },

  checkoutPage: async ({ context, baseUrl }, use) => {
    const page = await context.newPage();
    const checkout = new CheckoutPage(page);
    await checkout.open(baseUrl);
    await use(checkout);
  },

  popupPage: async ({ context, extensionId, checkoutPage }, use) => {
    // Ensure checkout page is open before opening popup so targetUrl resolution binds reliably
    void checkoutPage;
    const page = await context.newPage();
    const popup = new ExtensionPopupPage(page);
    await popup.open(extensionId, 'test-checkout.html');
    await use(popup);
  },
});

export { expect } from '@playwright/test';
