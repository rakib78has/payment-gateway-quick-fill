# Payment Gateway Quick-Fill (Manifest V3)

A developer and QA engineer browser extension for Chrome, Chromium, Brave, and Edge that instantly detects and autofills test card numbers, expiry dates, security codes, PayPal sandbox logins, and dummy billing details into checkout flows on **Stripe**, **Razorpay**, **Xendit**, **PayPal**, and custom forms.

---

## ⚡ Key Features

- **Multi-Gateway Presets**: Pre-configured with official test cards for **Stripe**, **Razorpay**, **Xendit**, **PayPal**, and **Generic Cards** (Visa, Mastercard, Amex, RuPay).
- **PayPal Wallet & Card Fields Support**: Includes PayPal Sandbox card testing scenarios (`4012...`, 3DS test cards, `CCREJECT-*` negative testing triggers) **and** a configurable **PayPal Sandbox Buyer (Wallet Login)** autofill preset (`login_email` / `login_password`).
- **Testing Scenarios at a Click**:
  - **Success Card** (frictionless pass)
  - **Insufficient Funds** (decline simulation)
  - **3D Secure / Authentication Required** (triggers bank OTP/modal challenge)
  - **Declined Card** (generic card issuer decline)
  - **Expired Card & Incorrect CVC** (field validation testing)
- **Dummy Billing Details Auto-Fill**: Toggleable one-click fill for Name, Email, Phone, Street Address, City, State, Postal/ZIP, and Country.
- **Custom Test Card Storage**: Store and organize proprietary internal gateway tokens or custom test numbers in `chrome.storage.local`.
- **Intelligent Heuristics**: Resilient DOM & iframe detection matching `autocomplete`, field `name`, `id`, `placeholder`, `aria-label`, and `label` texts.
- **Modern Framework Compatible**: Employs prototype setter bypass (`HTMLInputElement.prototype.value`) and dispatches synthetic `input`, `change`, and `blur` events so React, Vue, Angular, Svelte, and vanilla forms register changes immediately.
- **Visual Feedback & One-Click Copy**: Populated fields display a subtle green glow in the target tab. Quick one-click copy buttons for card number, expiry, and CVC are always available for cross-origin iframes.
- **Right-Click Context Menu**: Instant context menu items to quick-fill without opening the popup.

---

## 📂 File & Directory Structure

```text
payment-gateway-quick-fill/
├── manifest.json         # Manifest V3 configuration & permissions
├── presets.js            # Official test card numbers, scenarios & default billing data
├── background.js         # Service worker, storage defaults & context menu actions
├── content.js            # Resilient form detection heuristics & framework event dispatch
├── popup.html            # Extension popup layout (card preview, tabs, modals)
├── popup.css             # Developer-focused modern dark theme styling
├── popup.js              # Popup controller, tab switching, storage sync & messaging
├── test-checkout.html    # Interactive local checkout sandbox for end-to-end testing
├── generate_icons.py     # Standalone Python script to regenerate icons
├── icons/                # Extension icon assets
│   ├── icon16.png
│   ├── icon32.png
│   ├── icon48.png
│   └── icon128.png
└── README.md             # Documentation and usage guide
```

---

## 🚀 How to Install in Chrome / Chromium

1. **Clone or Download** this directory to your machine.
2. Open Google Chrome (or any Chromium browser: Brave, Edge, Opera, Arc).
3. Navigate to `chrome://extensions/` in the URL bar.
4. Enable the **"Developer mode"** toggle in the top-right corner.
5. Click the **"Load unpacked"** button in the top-left corner.
6. Select the project folder containing `manifest.json` (e.g. `payment-gateway-quick-fill`).
7. The **"Payment Gateway Quick-Fill"** extension will appear in your extensions list. Pin it to your toolbar for easy access!

---

## 🧪 Testing with the Sample Checkout Page

A complete test checkout sandbox (`test-checkout.html`) is included in the project:

1. Double-click or open `test-checkout.html` in Chrome (or serve the folder locally with HTTP).
2. Click the **Payment Quick-Fill** extension icon in your Chrome toolbar (or press `Ctrl+Shift+F` / `Cmd+Shift+F`).
3. Select a Gateway (**Stripe**, **Razorpay**, **Xendit**, or **PayPal**) and choose a scenario:
   - Example: Select **Stripe** -> **3D Secure (Auth Required)**.
4. Click **"Fill Checkout Form"**.
5. Observe the fields populate automatically and glow green.
6. Click **"Complete Test Payment"** on the checkout page to verify that the sandbox accurately responds to the selected scenario (Success, 3DS challenge, Insufficient funds, or Declined).

---

## 💳 Gateway Test Card Presets Reference

### 1. Stripe
| Scenario | Card Number | Exp | CVC | Expected Behavior |
| :--- | :--- | :--- | :--- | :--- |
| **Success** | `4242 4242 4242 4242` | `12/34` | `123` | Seamless successful payment |
| **Insufficient Funds** | `4000 0000 0000 9995` | `12/34` | `123` | Fails with `card_error (insufficient_funds)` |
| **3D Secure** | `4000 0000 0000 3155` | `12/34` | `123` | Prompts for 3DS authentication modal |
| **Declined** | `4000 0000 0000 0002` | `12/34` | `123` | Fails with `generic_decline` |
| **Expired** | `4000 0000 0000 0069` | `12/34` | `123` | Fails with `expired_card` validation |
| **Invalid CVC** | `4000 0000 0000 0127` | `12/34` | `123` | Fails with `incorrect_cvc` error |

### 2. Razorpay
| Scenario | Card Number | Exp | CVC | Expected Behavior |
| :--- | :--- | :--- | :--- | :--- |
| **Success (Visa)** | `4111 1111 1111 1111` | `12/30` | `123` | Standard domestic Visa test payment |
| **Insufficient Funds** | `4012 0000 0000 0009` | `12/30` | `123` | Simulates insufficient account balance |
| **3D Secure (OTP)** | `4386 2800 0000 0006` | `12/30` | `123` | Prompts for bank OTP challenge (Use `123456`) |
| **Declined** | `4012 0000 0000 0004` | `12/30` | `123` | Rejected by simulated issuing bank |
| **RuPay Domestic** | `5081 2600 0000 0007` | `12/30` | `123` | RuPay test card |

### 3. Xendit
| Scenario | Card Number | Exp | CVC | Expected Behavior |
| :--- | :--- | :--- | :--- | :--- |
| **Success (No 3DS)** | `4000 0000 0000 0000` | `12/30` | `123` | Instant success charge without 3DS |
| **Insufficient Funds**| `4000 0000 0000 0005` | `12/30` | `123` | Declined due to insufficient account balance |
| **3D Secure** | `4000 0000 0000 0002` | `12/30` | `123` | Triggers Xendit 3DS authentication modal |
| **Declined** | `4000 0000 0000 0004` | `12/30` | `123` | Generic issuer rejection |

### 4. PayPal
| Scenario | Card Number / Credentials | Cardholder / Trigger | Expected Behavior |
| :--- | :--- | :--- | :--- |
| **Success (Visa)** | `4012 8888 8888 1881` | `Alex Developer` | Standard PayPal Sandbox Card Fields / Guest success |
| **Insufficient Funds** | `4012 8888 8888 1881` | `CCREJECT-IF` | PayPal negative testing trigger for insufficient funds (code `5120`) |
| **3DS Pass (Frictionless)** | `4868 7191 9682 9038` | `Alex Developer` | 3DS enrolled & authenticated (`authentication_status: Y`) |
| **3DS Failed** | `4868 7191 5813 0060` | `Alex Developer` | Simulates failed 3DS authentication (`authentication_status: N`) |
| **Declined (Refused)** | `4012 8888 8888 1881` | `CCREJECT-REFUSED` | PayPal trigger for issuer refusal (code `0500`) |
| **Expired Trigger** | `4012 8888 8888 1881` | `CCREJECT-EC` | PayPal trigger for expired card (code `5400`) |
| **Sandbox Wallet Login** | Editable Sandbox Buyer Email & Password | — | Populates `login_email` & `login_password` on `sandbox.paypal.com` |

---

## ⚙️ Adding Custom Gateways, Test Cards & Editing Billing Defaults

### Adding a New Custom Gateway (No Code Required)
1. Click the **`+ Gateway`** button in the gateway tab bar (or the grid+ icon in the popup header).
2. Enter the **Gateway Name** (e.g. `SSLCommerz`, `Adyen`, `Paddle`, `bKash`), choose a **Tab Color**, and optionally enter an initial test card.
3. Click **"Add Gateway"**. Your new gateway tab appears immediately and is persisted in `chrome.storage.local`.

### Adding Custom Test Cards & Editing Billing
1. Click the **`+`** icon in the popup header to open **Custom Test Cards**.
2. Choose any built-in or custom gateway in **Target Gateway**, fill in the scenario name, number, expiration, CVC, and notes.
3. Click **"Save Custom Card"**. It is persisted to `chrome.storage.local` and instantly selectable from the dropdown.
4. Click the **User** icon in the popup header to edit the **Dummy Billing Information** (Name, Address, Email, Phone, ZIP).

---

## 🛠️ Extending with New Gateways

To add a new payment gateway (e.g. Adyen, PayPal, Braintree):
1. Open `presets.js`.
2. Add a new key to `DEFAULT_PRESETS`:
   ```javascript
   adyen: {
     name: 'Adyen',
     badge: 'Adyen Test',
     color: '#0ABF53',
     cards: [
       {
         id: 'adyen-success',
         name: 'Success Card',
         number: '4111 1111 1111 1111',
         expMonth: '03',
         expYear: '30',
         cvc: '737',
         scenario: 'success',
         description: 'Adyen 3DS standard test card'
       }
     ]
   }
   ```
3. Add a corresponding tab in `popup.html` or dynamically via **`+ Gateway`** in the popup UI.

---

## 🤖 Automated E2E Testing & CI/CD

- **Playwright TypeScript POM Suite:** See [e2e-tests/README.md](e2e-tests/README.md) (`cd e2e-tests && npm test`).
- **GitHub Actions CI/CD:** Configured in [.github/workflows/ci.yml](.github/workflows/ci.yml) to validate Manifest V3 bindings, run all 17 Playwright E2E tests in Chromium, package the production `.zip` bundle, and publish GitHub Releases on `v*.*.*` tags.
