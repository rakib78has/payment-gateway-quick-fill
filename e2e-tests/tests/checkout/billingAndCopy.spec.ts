import { expect, test } from '@fixtures/extensionFixture';
import { CUSTOM_BILLING_DATA } from '@data/testData';

test.describe('Billing Controls, Clipboard Copy & Edge Cases', () => {
  test('skips billing fields when "Include Dummy Billing Details" is disabled', async ({
    checkoutPage,
    popupPage,
  }) => {
    await popupPage.selectGateway('stripe');
    await popupPage.selectScenario('stripe-success');
    await popupPage.setIncludeBilling(false);

    await popupPage.clickFillCheckoutForm();
    await popupPage.expectStatus('success', /Filled \d+ fields?/i);

    await checkoutPage.bringToFront();
    await expect(checkoutPage.cardNumberInput).toHaveValue('4242 4242 4242 4242');
    await checkoutPage.expectBillingEmpty();
  });

  test('saves and applies custom dummy billing details to checkout form', async ({
    checkoutPage,
    popupPage,
  }) => {
    await popupPage.updateBillingDetails(CUSTOM_BILLING_DATA);
    await popupPage.expectStatus('success', /Billing settings updated/i);
    await expect(popupPage.billingSummaryLabel).toContainText(
      `${CUSTOM_BILLING_DATA.firstName} ${CUSTOM_BILLING_DATA.lastName}`
    );

    await popupPage.setIncludeBilling(true);
    await popupPage.selectGateway('stripe');
    await popupPage.selectScenario('stripe-success');
    await popupPage.clickFillCheckoutForm();
    await popupPage.expectStatus('success', /Filled \d+ fields?/i);

    await checkoutPage.bringToFront();
    await checkoutPage.expectBillingPopulated(CUSTOM_BILLING_DATA);
  });

  test('copies card number, expiry, and CVC to clipboard via 1-click buttons', async ({
    popupPage,
  }) => {
    await popupPage.selectGateway('stripe');
    await popupPage.selectScenario('stripe-success');

    await popupPage.copyCardNumberBtn.click();
    const copiedNumber = await popupPage['page'].evaluate(() => navigator.clipboard.readText());
    expect(copiedNumber).toBe('4242424242424242');

    await popupPage.copyExpiryBtn.click();
    const copiedExpiry = await popupPage['page'].evaluate(() => navigator.clipboard.readText());
    expect(copiedExpiry).toBe('12/34');

    await popupPage.copyCvcBtn.click();
    const copiedCvc = await popupPage['page'].evaluate(() => navigator.clipboard.readText());
    expect(copiedCvc).toBe('123');
  });

  test('shows warning when no checkout form inputs exist on target page', async ({
    context,
    extensionId,
    baseUrl,
  }) => {
    const emptyTarget = await context.newPage();
    await emptyTarget.goto(`${baseUrl}/empty.html`);

    const popupRaw = await context.newPage();
    const popup = new (await import('@pages/ExtensionPopupPage')).ExtensionPopupPage(popupRaw);
    await popup.open(extensionId, 'empty.html');

    await popup.clickFillCheckoutForm();
    await popup.expectStatus('warning', /No matching checkout inputs detected/i);
  });
});
