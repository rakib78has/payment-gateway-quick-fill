import { expect, test } from '@fixtures/extensionFixture';
import {
  DEFAULT_BILLING_DATA,
  GATEWAY_SCENARIOS,
  PAYPAL_SANDBOX_CREDENTIALS,
} from '@data/testData';

test.describe('Payment Gateway Quick-Fill - Checkout Scenarios E2E', () => {
  for (const scenario of GATEWAY_SCENARIOS) {
    test(`fills and validates [${scenario.gateway.toUpperCase()}] ${scenario.id}`, async ({
      checkoutPage,
      popupPage,
    }) => {
      await test.step('Select gateway and preset scenario in popup', async () => {
        await popupPage.selectGateway(scenario.gateway);
        await popupPage.selectScenario(scenario.cardId);
        await popupPage.setIncludeBilling(true);

        await expect(popupPage.cardNumberDisplay).toHaveText(scenario.expectedCardNumber);
        await expect(popupPage.cardExpiryDisplay).toHaveText(scenario.expectedExpiry);
        await expect(popupPage.cardCvcDisplay).toHaveText(scenario.expectedCvc);
      });

      await test.step('Trigger Fill Checkout Form and verify extension feedback', async () => {
        await popupPage.clickFillCheckoutForm();
        await popupPage.expectStatus('success', /Filled \d+ fields?/i);
      });

      await test.step('Verify checkout form fields and submit transaction', async () => {
        await checkoutPage.bringToFront();
        await checkoutPage.expectCardDetailsPopulated({
          cardNumber: scenario.expectedCardNumber,
          expiry: scenario.expectedExpiry,
          cvc: scenario.expectedCvc,
          cardholder: scenario.expectedCardholder,
        });

        const firstNameOverride = scenario.expectedCardholder.startsWith('CCREJECT-')
          ? scenario.expectedCardholder
          : undefined;
        await checkoutPage.expectBillingPopulated(DEFAULT_BILLING_DATA, firstNameOverride);

        await checkoutPage.submitPayment();
        await checkoutPage.expectPaymentResult(
          scenario.expectedBannerType,
          scenario.expectedBannerText
        );
      });
    });
  }

  test('fills PayPal Sandbox Buyer wallet login credentials', async ({
    checkoutPage,
    popupPage,
  }) => {
    await test.step('Expand PayPal wallet sandbox login section on checkout page', async () => {
      await checkoutPage.expandPayPalWalletSection();
    });

    await test.step('Configure sandbox credentials and select Wallet Login preset', async () => {
      await popupPage.bringToFront();
      await popupPage.selectGateway('paypal');
      await popupPage.selectScenario('paypal-wallet-login');

      await expect(popupPage.walletLoginView).toBeVisible();
      await expect(popupPage.fillBtnLabel).toHaveText('Fill PayPal Sandbox Login');

      await popupPage.updatePayPalSandboxCredentials(
        PAYPAL_SANDBOX_CREDENTIALS.email,
        PAYPAL_SANDBOX_CREDENTIALS.password
      );
      await expect(popupPage.walletEmailDisplay).toHaveText(PAYPAL_SANDBOX_CREDENTIALS.email);
    });

    await test.step('Fill PayPal login form and verify authentication banner', async () => {
      await popupPage.clickFillCheckoutForm();
      await popupPage.expectStatus('success', /Filled 2 fields/i);

      await checkoutPage.bringToFront();
      await expect(checkoutPage.paypalLoginEmailInput).toHaveValue(PAYPAL_SANDBOX_CREDENTIALS.email);
      await expect(checkoutPage.paypalLoginPasswordInput).toHaveValue(
        PAYPAL_SANDBOX_CREDENTIALS.password
      );

      await checkoutPage.submitPayPalWalletLogin();
      await checkoutPage.expectPayPalLoginResult(
        'success',
        new RegExp(`Authenticated as ${PAYPAL_SANDBOX_CREDENTIALS.email}`, 'i')
      );
    });
  });
});
