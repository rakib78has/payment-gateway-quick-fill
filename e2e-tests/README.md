# Payment Gateway Quick-Fill — Playwright TypeScript POM Framework

An industry-standard **Playwright + TypeScript Page Object Model (POM)** E2E test automation suite covering the **Payment Gateway Quick-Fill** Manifest V3 browser extension and `test-checkout.html`.

---

## 🏗️ Framework Architecture

```text
e2e-tests/
├── playwright.config.ts           # Playwright configuration (HTML + JUnit + List reporters, trace/video/screenshot on failure)
├── tsconfig.json                  # Strict TypeScript config with clean path aliases (@pages/*, @fixtures/*, @data/*, @utils/*, @config/*)
├── package.json                   # Cross-platform test, headed, UI, debug & typecheck npm scripts
├── .env.example                   # Environment override template
└── src/
    ├── config/env.ts              # Typed runtime environment loader
    ├── data/testData.ts           # Typed test scenario matrices, gateway seeds & billing fixtures
    ├── fixtures/extensionFixture.ts # Isolated persistent Chromium context + unpacked extension loader + POM injection
    ├── pages/
    │   ├── BasePage.ts            # Abstract Base Page Object with resilient action & assertion wrappers
    │   ├── ExtensionPopupPage.ts  # Page Object for popup.html (tabs, presets, clipboard, custom gateway & card modals, billing, PayPal sandbox)
    │   └── CheckoutPage.ts        # Page Object for test-checkout.html (billing, card fields, PayPal wallet section, validation assertions)
    └── utils/
        ├── browserResolver.ts     # Auto-detects Playwright bundled Chromium or local ms-playwright cached binary
        └── localServer.ts         # Ephemeral localhost HTTP server for serving test-checkout.html
└── tests/
    ├── checkout/
    │   ├── gatewayQuickFill.spec.ts  # Data-driven E2E flows for Stripe, Razorpay, Xendit, PayPal (Card + CCREJECT-* + Wallet Login)
    │   └── billingAndCopy.spec.ts    # Billing toggle, custom billing persistence, 1-click clipboard copy & empty-page warning
    └── extension/
        ├── customGateways.spec.ts    # Creating/deleting custom gateways (SSLCommerz, Adyen) & custom cards
        └── persistence.spec.ts       # Remembering last selected gateway, scenario & toggle state across reloads
```

---

## 🚀 Getting Started

1. **Install dependencies** (from inside `e2e-tests/`):
   ```bash
   cd e2e-tests
   npm install
   npx playwright install chromium
   ```

2. **Typecheck TypeScript (`tsc --noEmit`)**:
   ```bash
   npm run typecheck
   ```

3. **Run all E2E tests (headless Chromium via `--headless=new`)**:
   ```bash
   npm test
   ```

4. **Run tests in headed mode (watch the browser live)**:
   ```bash
   npm run test:headed
   ```

5. **Run specific test suites or inspect HTML report**:
   ```bash
   npm run test:checkout
   npm run test:extension
   npm run test:ui
   npm run test:report
   ```
