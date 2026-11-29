import { expect, test } from '@fixtures/extensionFixture';
import {
  CUSTOM_CARD_FOR_GATEWAY,
  CUSTOM_GATEWAY_ADYEN,
  CUSTOM_GATEWAY_SSLCOMMERZ,
} from '@data/testData';

test.describe('Custom Gateways & Custom Cards Management', () => {
  test('creates custom gateway without card, adds card from empty state, and fills checkout', async ({
    checkoutPage,
    popupPage,
  }) => {
    await test.step('Create SSLCommerz custom gateway without an initial card', async () => {
      await popupPage.addCustomGateway(CUSTOM_GATEWAY_SSLCOMMERZ);
      await popupPage.expectStatus('success', /Added gateway "SSLCommerz"/i);

      await expect(popupPage.getGatewayTabByName('SSLCommerz')).toHaveClass(/active/);
      await expect(popupPage.emptyGatewayView).toBeVisible();
      await expect(popupPage.fillFormBtn).toBeDisabled();
    });

    await test.step('Add a custom test card via the empty-state CTA', async () => {
      await popupPage.addCustomCard(
        {
          gateway: '', // Pre-selected automatically to SSLCommerz
          name: 'SSL Visa Sandbox',
          number: '4111 1111 1111 1111',
          expMonth: '11',
          expYear: '31',
          cvc: '456',
          cardholder: 'QA Merchant',
          zip: '1212',
          description: 'SSLCommerz sandbox success card',
        },
        true
      );

      await expect(popupPage.emptyGatewayView).toBeHidden();
      await expect(popupPage.fillFormBtn).toBeEnabled();
      await expect(popupPage.cardNumberDisplay).toHaveText('4111 1111 1111 1111');
      await expect(popupPage.cardGatewayBadge).toHaveText('SSLCommerz Sandbox');
    });

    await test.step('Fill checkout form using custom gateway card and verify persistence', async () => {
      await popupPage.clickFillCheckoutForm();
      await popupPage.expectStatus('success', /Filled \d+ fields?/i);

      await checkoutPage.bringToFront();
      await checkoutPage.expectCardDetailsPopulated({
        cardNumber: '4111 1111 1111 1111',
        expiry: '11/31',
        cvc: '456',
        cardholder: 'QA Merchant',
      });

      await popupPage.bringToFront();
      await popupPage.reload();
      await expect(popupPage.getGatewayTabByName('SSLCommerz')).toHaveClass(/active/);
      await expect(popupPage.cardNumberDisplay).toHaveText('4111 1111 1111 1111');
    });
  });

  test('creates custom gateway with initial card and supports deleting custom gateway', async ({
    popupPage,
  }) => {
    await popupPage.addCustomGateway(CUSTOM_GATEWAY_ADYEN);
    await popupPage.expectStatus('success', /Added gateway "Adyen"/i);

    await expect(popupPage.getGatewayTabByName('Adyen')).toHaveClass(/active/);
    await expect(popupPage.cardNumberDisplay).toHaveText('4111 1111 1111 1111');
    await expect(popupPage.cardExpiryDisplay).toHaveText('03/30');
    await expect(popupPage.cardCvcDisplay).toHaveText('737');

    // Delete the custom gateway and ensure fallback to Stripe
    await popupPage.deleteCustomGateway('Adyen');
    await expect(popupPage.getGatewayTabByName('Adyen')).toHaveCount(0);
    await expect(popupPage.getGatewayTab('stripe')).toHaveClass(/active/);
  });

  test('adds and deletes a custom card on a built-in gateway', async ({ popupPage }) => {
    await popupPage.selectGateway('stripe');
    await popupPage.addCustomCard(CUSTOM_CARD_FOR_GATEWAY);

    await expect(popupPage.cardNumberDisplay).toHaveText(CUSTOM_CARD_FOR_GATEWAY.number);
    await expect(popupPage.cardHolderDisplay).toHaveText(CUSTOM_CARD_FOR_GATEWAY.cardholder);

    await popupPage.deleteCustomCard(CUSTOM_CARD_FOR_GATEWAY.name);
    await expect(popupPage.cardNumberDisplay).toHaveText('4242 4242 4242 4242');
  });
});
