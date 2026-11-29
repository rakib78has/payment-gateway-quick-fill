import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { BillingSeed, CustomCardSeed, CustomGatewaySeed } from '@data/testData';

/**
 * Page Object Model for the Payment Gateway Quick-Fill Extension Popup (`popup.html`).
 */
export class ExtensionPopupPage extends BasePage {
  // Header & Toolbar Actions
  readonly gatewayTabsContainer: Locator;
  readonly addGatewayInlineBtn: Locator;
  readonly gatewayManagerBtn: Locator;
  readonly customCardManagerBtn: Locator;
  readonly billingManagerBtn: Locator;

  // Scenario Selector & Virtual Card Preview
  readonly cardSelector: Locator;
  readonly cardGatewayBadge: Locator;
  readonly cardScenarioBadge: Locator;
  readonly cardFieldsView: Locator;
  readonly cardNumberDisplay: Locator;
  readonly cardExpiryDisplay: Locator;
  readonly cardCvcDisplay: Locator;
  readonly cardHolderDisplay: Locator;
  readonly cardDescription: Locator;
  readonly copyCardNumberBtn: Locator;
  readonly copyExpiryBtn: Locator;
  readonly copyCvcBtn: Locator;

  // Wallet Login Preview (PayPal Sandbox)
  readonly walletLoginView: Locator;
  readonly walletEmailDisplay: Locator;
  readonly walletPasswordDisplay: Locator;
  readonly toggleWalletPwBtn: Locator;
  readonly copyWalletEmailBtn: Locator;
  readonly copyWalletPasswordBtn: Locator;
  readonly editPaypalSandboxBtn: Locator;

  // Empty Custom Gateway State
  readonly emptyGatewayView: Locator;
  readonly addCardForGatewayBtn: Locator;

  // Options & Primary Action
  readonly billingToggleInput: Locator;
  readonly billingToggleLabel: Locator;
  readonly billingSummaryLabel: Locator;
  readonly fillFormBtn: Locator;
  readonly fillBtnLabel: Locator;
  readonly statusFeedback: Locator;
  readonly statusText: Locator;

  // Custom Gateways Modal
  readonly gatewayModal: Locator;
  readonly closeGatewayModalBtn: Locator;
  readonly newGatewayNameInput: Locator;
  readonly newGatewayColorInput: Locator;
  readonly newGatewayBadgeInput: Locator;
  readonly initCardNameInput: Locator;
  readonly initCardNumberInput: Locator;
  readonly initCardMonthInput: Locator;
  readonly initCardYearInput: Locator;
  readonly initCardCvcInput: Locator;
  readonly saveGatewayBtn: Locator;
  readonly customGatewaysCount: Locator;
  readonly customGatewaysList: Locator;

  // Custom Cards Modal
  readonly customCardModal: Locator;
  readonly closeCustomCardModalBtn: Locator;
  readonly newCardGatewaySelect: Locator;
  readonly newCardNameInput: Locator;
  readonly newCardNumberInput: Locator;
  readonly newCardExpMonthInput: Locator;
  readonly newCardExpYearInput: Locator;
  readonly newCardCvcInput: Locator;
  readonly newCardHolderInput: Locator;
  readonly newCardZipInput: Locator;
  readonly newCardDescInput: Locator;
  readonly saveCustomCardBtn: Locator;
  readonly customCardsCount: Locator;
  readonly customCardsList: Locator;

  // Billing Modal
  readonly billingModal: Locator;
  readonly closeBillingModalBtn: Locator;
  readonly billingFirstNameInput: Locator;
  readonly billingLastNameInput: Locator;
  readonly billingEmailInput: Locator;
  readonly billingPhoneInput: Locator;
  readonly billingAddr1Input: Locator;
  readonly billingAddr2Input: Locator;
  readonly billingCityInput: Locator;
  readonly billingStateInput: Locator;
  readonly billingZipInput: Locator;
  readonly billingCountryInput: Locator;
  readonly saveBillingBtn: Locator;

  // PayPal Sandbox Credentials Modal
  readonly paypalSandboxModal: Locator;
  readonly closePaypalModalBtn: Locator;
  readonly paypalSbEmailInput: Locator;
  readonly paypalSbPasswordInput: Locator;
  readonly savePaypalSandboxBtn: Locator;

  constructor(page: Page) {
    super(page);

    this.gatewayTabsContainer = page.locator('#gateway-tabs');
    this.addGatewayInlineBtn = page.locator('.add-gateway-tab');
    this.gatewayManagerBtn = page.locator('#btn-gateway-manager');
    this.customCardManagerBtn = page.locator('#btn-custom-manager');
    this.billingManagerBtn = page.locator('#btn-billing-manager');

    this.cardSelector = page.locator('#card-selector');
    this.cardGatewayBadge = page.locator('#card-gateway-badge');
    this.cardScenarioBadge = page.locator('#card-scenario-badge');
    this.cardFieldsView = page.locator('#card-fields-view');
    this.cardNumberDisplay = page.locator('#card-number-display');
    this.cardExpiryDisplay = page.locator('#card-expiry-display');
    this.cardCvcDisplay = page.locator('#card-cvc-display');
    this.cardHolderDisplay = page.locator('#card-holder-display');
    this.cardDescription = page.locator('#card-description');
    this.copyCardNumberBtn = page.locator('#copy-card-number');
    this.copyExpiryBtn = page.locator('#copy-expiry');
    this.copyCvcBtn = page.locator('#copy-cvc');

    this.walletLoginView = page.locator('#wallet-login-view');
    this.walletEmailDisplay = page.locator('#wallet-email-display');
    this.walletPasswordDisplay = page.locator('#wallet-password-display');
    this.toggleWalletPwBtn = page.locator('#toggle-wallet-pw');
    this.copyWalletEmailBtn = page.locator('#copy-wallet-email');
    this.copyWalletPasswordBtn = page.locator('#copy-wallet-password');
    this.editPaypalSandboxBtn = page.locator('#btn-edit-paypal-sandbox');

    this.emptyGatewayView = page.locator('#empty-gateway-view');
    this.addCardForGatewayBtn = page.locator('#btn-add-card-for-gateway');

    this.billingToggleInput = page.locator('#toggle-billing');
    this.billingToggleLabel = page.locator('.toggle-control');
    this.billingSummaryLabel = page.locator('#billing-summary-label');
    this.fillFormBtn = page.locator('#btn-fill-form');
    this.fillBtnLabel = page.locator('#btn-fill-label');
    this.statusFeedback = page.locator('#status-feedback');
    this.statusText = page.locator('#status-text');

    this.gatewayModal = page.locator('#gateway-modal');
    this.closeGatewayModalBtn = page.locator('#close-gateway-modal');
    this.newGatewayNameInput = page.locator('#new-gateway-name');
    this.newGatewayColorInput = page.locator('#new-gateway-color');
    this.newGatewayBadgeInput = page.locator('#new-gateway-badge');
    this.initCardNameInput = page.locator('#init-card-name');
    this.initCardNumberInput = page.locator('#init-card-number');
    this.initCardMonthInput = page.locator('#init-card-month');
    this.initCardYearInput = page.locator('#init-card-year');
    this.initCardCvcInput = page.locator('#init-card-cvc');
    this.saveGatewayBtn = page.locator('#btn-save-custom-gateway');
    this.customGatewaysCount = page.locator('#custom-gateways-count');
    this.customGatewaysList = page.locator('#custom-gateways-list');

    this.customCardModal = page.locator('#custom-modal');
    this.closeCustomCardModalBtn = page.locator('#close-custom-modal');
    this.newCardGatewaySelect = page.locator('#new-card-gateway');
    this.newCardNameInput = page.locator('#new-card-name');
    this.newCardNumberInput = page.locator('#new-card-number');
    this.newCardExpMonthInput = page.locator('#new-card-exp-month');
    this.newCardExpYearInput = page.locator('#new-card-exp-year');
    this.newCardCvcInput = page.locator('#new-card-cvc');
    this.newCardHolderInput = page.locator('#new-card-holder');
    this.newCardZipInput = page.locator('#new-card-zip');
    this.newCardDescInput = page.locator('#new-card-desc');
    this.saveCustomCardBtn = page.locator('#btn-save-custom-card');
    this.customCardsCount = page.locator('#custom-cards-count');
    this.customCardsList = page.locator('#custom-cards-list');

    this.billingModal = page.locator('#billing-modal');
    this.closeBillingModalBtn = page.locator('#close-billing-modal');
    this.billingFirstNameInput = page.locator('#billing-fname');
    this.billingLastNameInput = page.locator('#billing-lname');
    this.billingEmailInput = page.locator('#billing-email');
    this.billingPhoneInput = page.locator('#billing-phone');
    this.billingAddr1Input = page.locator('#billing-addr1');
    this.billingAddr2Input = page.locator('#billing-addr2');
    this.billingCityInput = page.locator('#billing-city');
    this.billingStateInput = page.locator('#billing-state');
    this.billingZipInput = page.locator('#billing-zip');
    this.billingCountryInput = page.locator('#billing-country');
    this.saveBillingBtn = page.locator('#btn-save-billing');

    this.paypalSandboxModal = page.locator('#paypal-sandbox-modal');
    this.closePaypalModalBtn = page.locator('#close-paypal-modal');
    this.paypalSbEmailInput = page.locator('#paypal-sb-email');
    this.paypalSbPasswordInput = page.locator('#paypal-sb-password');
    this.savePaypalSandboxBtn = page.locator('#btn-save-paypal-sandbox');
  }

  /**
   * Opens the extension popup page and binds it to the target checkout URL hint.
   */
  async open(extensionId: string, targetUrlHint = 'test-checkout.html'): Promise<void> {
    await this.goto(`chrome-extension://${extensionId}/popup.html?targetUrl=${encodeURIComponent(targetUrlHint)}`);
    await this.gatewayTabsContainer.locator('.tab-btn[data-gateway]').first().waitFor({ state: 'visible' });
  }

  getGatewayTab(gatewayId: string): Locator {
    return this.gatewayTabsContainer.locator(`.tab-btn[data-gateway="${gatewayId}"]`);
  }

  getGatewayTabByName(name: string): Locator {
    return this.gatewayTabsContainer.locator('.tab-btn[data-gateway]').filter({ hasText: name });
  }

  async selectGateway(gatewayId: string): Promise<void> {
    await this.clickSafe(this.getGatewayTab(gatewayId));
    await expect(this.getGatewayTab(gatewayId)).toHaveClass(/active/);
  }

  async selectGatewayByName(name: string): Promise<void> {
    const tab = this.getGatewayTabByName(name).first();
    await this.clickSafe(tab);
    await expect(tab).toHaveClass(/active/);
  }

  async selectScenario(cardId: string): Promise<void> {
    await this.selectOptionSafe(this.cardSelector, cardId);
  }

  async setIncludeBilling(enabled: boolean): Promise<void> {
    const isChecked = await this.billingToggleInput.isChecked();
    if (isChecked !== enabled) {
      await this.billingToggleLabel.click();
    }
    if (enabled) {
      await expect(this.billingToggleInput).toBeChecked();
    } else {
      await expect(this.billingToggleInput).not.toBeChecked();
    }
  }

  async clickFillCheckoutForm(): Promise<void> {
    await this.clickSafe(this.fillFormBtn);
  }

  async expectStatus(type: 'success' | 'warning' | 'error', textPattern?: string | RegExp): Promise<void> {
    await expect(this.statusFeedback).toBeVisible();
    await expect(this.statusFeedback).toHaveClass(new RegExp(`\\b${type}\\b`));
    if (textPattern) {
      await expect(this.statusText).toHaveText(textPattern);
    }
  }

  async addCustomGateway(data: CustomGatewaySeed): Promise<void> {
    await this.clickSafe(this.addGatewayInlineBtn);
    await expect(this.gatewayModal).toBeVisible();

    await this.fillSafe(this.newGatewayNameInput, data.name);
    await this.newGatewayColorInput.fill(data.color);
    await this.fillSafe(this.newGatewayBadgeInput, data.badge);

    if (data.initialCard) {
      await this.fillSafe(this.initCardNameInput, data.initialCard.name);
      await this.fillSafe(this.initCardNumberInput, data.initialCard.number);
      await this.fillSafe(this.initCardMonthInput, data.initialCard.expMonth);
      await this.fillSafe(this.initCardYearInput, data.initialCard.expYear);
      await this.fillSafe(this.initCardCvcInput, data.initialCard.cvc);
    }

    await this.clickSafe(this.saveGatewayBtn);
    await expect(this.gatewayModal).toBeHidden();
  }

  async deleteCustomGateway(name: string): Promise<void> {
    await this.clickSafe(this.gatewayManagerBtn);
    await expect(this.gatewayModal).toBeVisible();

    const row = this.customGatewaysList.locator('.custom-card-item').filter({ hasText: name });
    await expect(row).toBeVisible();
    await row.locator('.delete-card-btn').click();
    await expect(row).toHaveCount(0);

    await this.clickSafe(this.closeGatewayModalBtn);
    await expect(this.gatewayModal).toBeHidden();
  }

  async addCustomCard(data: CustomCardSeed, viaEmptyStateButton = false): Promise<void> {
    if (viaEmptyStateButton) {
      await this.clickSafe(this.addCardForGatewayBtn);
    } else {
      await this.clickSafe(this.customCardManagerBtn);
    }
    await expect(this.customCardModal).toBeVisible();

    if (data.gateway) {
      await this.selectOptionSafe(this.newCardGatewaySelect, data.gateway);
    }
    await this.fillSafe(this.newCardNameInput, data.name);
    await this.fillSafe(this.newCardNumberInput, data.number);
    await this.fillSafe(this.newCardExpMonthInput, data.expMonth);
    await this.fillSafe(this.newCardExpYearInput, data.expYear);
    await this.fillSafe(this.newCardCvcInput, data.cvc);
    await this.fillSafe(this.newCardHolderInput, data.cardholder);
    await this.fillSafe(this.newCardZipInput, data.zip);
    await this.fillSafe(this.newCardDescInput, data.description);

    await this.clickSafe(this.saveCustomCardBtn);
    await this.clickSafe(this.closeCustomCardModalBtn);
    await expect(this.customCardModal).toBeHidden();
  }

  async deleteCustomCard(cardName: string): Promise<void> {
    await this.clickSafe(this.customCardManagerBtn);
    await expect(this.customCardModal).toBeVisible();

    const item = this.customCardsList.locator('.custom-card-item').filter({ hasText: cardName });
    await expect(item).toBeVisible();
    await item.locator('.delete-card-btn').click();
    await expect(item).toHaveCount(0);

    await this.clickSafe(this.closeCustomCardModalBtn);
    await expect(this.customCardModal).toBeHidden();
  }

  async updateBillingDetails(billing: BillingSeed): Promise<void> {
    await this.clickSafe(this.billingManagerBtn);
    await expect(this.billingModal).toBeVisible();

    await this.fillSafe(this.billingFirstNameInput, billing.firstName);
    await this.fillSafe(this.billingLastNameInput, billing.lastName);
    await this.fillSafe(this.billingEmailInput, billing.email);
    await this.fillSafe(this.billingPhoneInput, billing.phone);
    await this.fillSafe(this.billingAddr1Input, billing.address1);
    await this.fillSafe(this.billingAddr2Input, billing.address2);
    await this.fillSafe(this.billingCityInput, billing.city);
    await this.fillSafe(this.billingStateInput, billing.state);
    await this.fillSafe(this.billingZipInput, billing.postalCode);
    await this.fillSafe(this.billingCountryInput, billing.country);

    await this.clickSafe(this.saveBillingBtn);
    await expect(this.billingModal).toBeHidden();
  }

  async updatePayPalSandboxCredentials(email: string, password: string): Promise<void> {
    await this.clickSafe(this.editPaypalSandboxBtn);
    await expect(this.paypalSandboxModal).toBeVisible();

    await this.fillSafe(this.paypalSbEmailInput, email);
    await this.fillSafe(this.paypalSbPasswordInput, password);
    await this.clickSafe(this.savePaypalSandboxBtn);
    await expect(this.paypalSandboxModal).toBeHidden();
  }
}
