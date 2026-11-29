import { expect, test } from '@fixtures/extensionFixture';

test.describe('Extension State Persistence', () => {
  test('remembers last selected gateway, scenario, and billing toggle across popup reloads', async ({
    popupPage,
  }) => {
    await popupPage.selectGateway('paypal');
    await popupPage.selectScenario('paypal-3ds-pass');
    await popupPage.setIncludeBilling(false);

    await expect(popupPage.cardNumberDisplay).toHaveText('4868 7191 9682 9038');

    // Simulate reopening the popup
    await popupPage.reload();

    await expect(popupPage.getGatewayTab('paypal')).toHaveClass(/active/);
    await expect(popupPage.cardSelector).toHaveValue('paypal-3ds-pass');
    await expect(popupPage.cardNumberDisplay).toHaveText('4868 7191 9682 9038');
    await expect(popupPage.billingToggleInput).not.toBeChecked();
  });
});
