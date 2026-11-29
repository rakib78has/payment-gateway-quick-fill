import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { BillingSeed } from '@data/testData';

/**
 * Page Object Model for the target checkout sandbox (`test-checkout.html`).
 */
export class CheckoutPage extends BasePage {
  // Billing Address Inputs
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly emailInput: Locator;
  readonly phoneInput: Locator;
  readonly address1Input: Locator;
  readonly address2Input: Locator;
  readonly cityInput: Locator;
  readonly stateInput: Locator;
  readonly zipInput: Locator;
  readonly countrySelect: Locator;

  // Payment Card Inputs
  readonly cardholderNameInput: Locator;
  readonly cardNumberInput: Locator;
  readonly cardExpiryInput: Locator;
  readonly cardCvcInput: Locator;

  // Alternate Split Expiry Controls
  readonly splitExpiryDetails: Locator;
  readonly splitExpirySummary: Locator;
  readonly expMonthSelect: Locator;
  readonly expYearSelect: Locator;

  // Checkout Actions & Result
  readonly submitPaymentBtn: Locator;
  readonly clearFormBtn: Locator;
  readonly resultBanner: Locator;

  // Simulated PayPal Sandbox Wallet Login Section
  readonly paypalWalletDetails: Locator;
  readonly paypalWalletSummary: Locator;
  readonly paypalLoginEmailInput: Locator;
  readonly paypalLoginPasswordInput: Locator;
  readonly paypalLoginSubmitBtn: Locator;
  readonly paypalLoginResult: Locator;

  constructor(page: Page) {
    super(page);

    this.firstNameInput = page.locator('#first-name');
    this.lastNameInput = page.locator('#last-name');
    this.emailInput = page.locator('#email');
    this.phoneInput = page.locator('#phone');
    this.address1Input = page.locator('#address1');
    this.address2Input = page.locator('#address2');
    this.cityInput = page.locator('#city');
    this.stateInput = page.locator('#state');
    this.zipInput = page.locator('#zip');
    this.countrySelect = page.locator('#country');

    this.cardholderNameInput = page.locator('#cardholder-name');
    this.cardNumberInput = page.locator('#card-number');
    this.cardExpiryInput = page.locator('#card-expiry');
    this.cardCvcInput = page.locator('#card-cvc');

    this.splitExpiryDetails = page.locator('details').filter({ hasText: 'Alternate Split Expiry' });
    this.splitExpirySummary = this.splitExpiryDetails.locator('summary');
    this.expMonthSelect = page.locator('#exp-month');
    this.expYearSelect = page.locator('#exp-year');

    this.submitPaymentBtn = page.locator('#checkout-form button[type="submit"]');
    this.clearFormBtn = page.locator('#btn-clear');
    this.resultBanner = page.locator('#result-box');

    this.paypalWalletDetails = page.locator('#paypal-wallet-sandbox');
    this.paypalWalletSummary = this.paypalWalletDetails.locator('summary');
    this.paypalLoginEmailInput = page.locator('#login_email');
    this.paypalLoginPasswordInput = page.locator('#login_password');
    this.paypalLoginSubmitBtn = page.locator('#paypal-login-test-form button[type="submit"]');
    this.paypalLoginResult = page.locator('#paypal-login-result');
  }

  async open(baseUrl: string): Promise<void> {
    await this.goto(`${baseUrl}/test-checkout.html`);
    await expect(this.cardNumberInput).toBeVisible();
  }

  async resetForm(): Promise<void> {
    await this.clickSafe(this.clearFormBtn);
    await expect(this.cardNumberInput).toHaveValue('');
    await expect(this.resultBanner).toBeHidden();
  }

  async submitPayment(): Promise<void> {
    await this.clickSafe(this.submitPaymentBtn);
  }

  async expandPayPalWalletSection(): Promise<void> {
    const isOpen = await this.paypalWalletDetails.getAttribute('open');
    if (isOpen === null) {
      await this.clickSafe(this.paypalWalletSummary);
    }
    await expect(this.paypalLoginEmailInput).toBeVisible();
  }

  async submitPayPalWalletLogin(): Promise<void> {
    await this.clickSafe(this.paypalLoginSubmitBtn);
  }

  async expectCardDetailsPopulated(expected: {
    cardNumber: string;
    expiry: string;
    cvc: string;
    cardholder: string;
  }): Promise<void> {
    // `#card-expiry` uses placeholder "MM / YY", so content.js formats "MM/YY" -> "MM / YY"
    const normalizedExpiry = expected.expiry.replace(/\s*\/\s*/, ' / ');
    await expect(this.cardNumberInput).toHaveValue(expected.cardNumber);
    await expect(this.cardExpiryInput).toHaveValue(normalizedExpiry);
    await expect(this.cardCvcInput).toHaveValue(expected.cvc);
    await expect(this.cardholderNameInput).toHaveValue(expected.cardholder);
  }

  async expectBillingPopulated(billing: BillingSeed, expectedFirstNameOverride?: string): Promise<void> {
    await expect(this.firstNameInput).toHaveValue(expectedFirstNameOverride || billing.firstName);
    await expect(this.lastNameInput).toHaveValue(billing.lastName);
    await expect(this.emailInput).toHaveValue(billing.email);
    await expect(this.phoneInput).toHaveValue(billing.phone);
    await expect(this.address1Input).toHaveValue(billing.address1);
    await expect(this.address2Input).toHaveValue(billing.address2);
    await expect(this.cityInput).toHaveValue(billing.city);
    await expect(this.stateInput).toHaveValue(billing.state);
    await expect(this.zipInput).toHaveValue(billing.postalCode);
    await expect(this.countrySelect).toHaveValue('US');
  }

  async expectBillingEmpty(): Promise<void> {
    await expect(this.firstNameInput).toHaveValue('');
    await expect(this.emailInput).toHaveValue('');
    await expect(this.address1Input).toHaveValue('');
    await expect(this.cityInput).toHaveValue('');
  }

  async expectPaymentResult(type: 'success' | 'warning' | 'error', textPattern: string | RegExp): Promise<void> {
    await expect(this.resultBanner).toBeVisible();
    await expect(this.resultBanner).toHaveClass(new RegExp(`\\b${type}\\b`));
    await expect(this.resultBanner).toHaveText(textPattern);
  }

  async expectPayPalLoginResult(type: 'success' | 'error', textPattern: string | RegExp): Promise<void> {
    await expect(this.paypalLoginResult).toBeVisible();
    await expect(this.paypalLoginResult).toHaveClass(new RegExp(`\\b${type}\\b`));
    await expect(this.paypalLoginResult).toHaveText(textPattern);
  }
}
