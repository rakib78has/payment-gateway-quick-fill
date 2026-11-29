/**
 * Payment Gateway Quick-Fill - Background Service Worker (Manifest V3)
 * Handles storage initialization, user preferences, and background tasks.
 */

// Import presets
importScripts('presets.js');

chrome.runtime.onInstalled.addListener(async (details) => {
  console.log('[PG Quick-Fill] Extension installed/updated:', details.reason);

  const existingData = await chrome.storage.local.get([
    'customGateways',
    'customCards',
    'lastGateway',
    'lastCardId',
    'billingDetails',
    'paypalSandboxAccount',
    'fillBillingEnabled'
  ]);

  const initialSettings = {};

  if (!existingData.lastGateway) {
    initialSettings.lastGateway = 'stripe';
  }

  if (!existingData.lastCardId) {
    initialSettings.lastCardId = 'stripe-success';
  }

  if (!existingData.customGateways) {
    initialSettings.customGateways = [];
  }

  if (!existingData.customCards) {
    initialSettings.customCards = [];
  }

  if (!existingData.billingDetails) {
    initialSettings.billingDetails = DEFAULT_BILLING;
  }

  if (!existingData.paypalSandboxAccount) {
    initialSettings.paypalSandboxAccount = DEFAULT_PAYPAL_SANDBOX;
  }

  if (existingData.fillBillingEnabled === undefined) {
    initialSettings.fillBillingEnabled = true;
  }

  if (Object.keys(initialSettings).length > 0) {
    await chrome.storage.local.set(initialSettings);
  }

  // Create context menus for quick convenience
  try {
    chrome.contextMenus.removeAll(() => {
      chrome.contextMenus.create({
        id: 'pg-quick-fill-parent',
        title: 'Payment Gateway Quick-Fill',
        contexts: ['editable', 'page']
      });

      chrome.contextMenus.create({
        id: 'fill-stripe-success',
        parentId: 'pg-quick-fill-parent',
        title: 'Fill Stripe Success Card (4242...)',
        contexts: ['editable', 'page']
      });

      chrome.contextMenus.create({
        id: 'fill-razorpay-success',
        parentId: 'pg-quick-fill-parent',
        title: 'Fill Razorpay Success Card (4111...)',
        contexts: ['editable', 'page']
      });

      chrome.contextMenus.create({
        id: 'fill-xendit-success',
        parentId: 'pg-quick-fill-parent',
        title: 'Fill Xendit Success Card (4000...)',
        contexts: ['editable', 'page']
      });

      chrome.contextMenus.create({
        id: 'fill-paypal-success',
        parentId: 'pg-quick-fill-parent',
        title: 'Fill PayPal Success Card (4012...)',
        contexts: ['editable', 'page']
      });

      chrome.contextMenus.create({
        id: 'fill-paypal-wallet',
        parentId: 'pg-quick-fill-parent',
        title: 'Fill PayPal Sandbox Wallet Login',
        contexts: ['editable', 'page']
      });

      chrome.contextMenus.create({
        id: 'fill-billing-only',
        parentId: 'pg-quick-fill-parent',
        title: 'Fill Dummy Billing Details',
        contexts: ['editable', 'page']
      });
    });
  } catch (err) {
    console.warn('[PG Quick-Fill] Context menu creation error:', err);
  }
});

// Handle Context Menu clicks
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (!tab || !tab.id) return;

  const storage = await chrome.storage.local.get(['billingDetails', 'paypalSandboxAccount']);
  const billing = storage.billingDetails || DEFAULT_BILLING;
  const paypalSandbox = storage.paypalSandboxAccount || DEFAULT_PAYPAL_SANDBOX;

  let cardToFill = null;
  let fillBilling = false;

  if (info.menuItemId === 'fill-stripe-success') {
    cardToFill = DEFAULT_PRESETS.stripe.cards[0];
    fillBilling = true;
  } else if (info.menuItemId === 'fill-razorpay-success') {
    cardToFill = DEFAULT_PRESETS.razorpay.cards[0];
    fillBilling = true;
  } else if (info.menuItemId === 'fill-xendit-success') {
    cardToFill = DEFAULT_PRESETS.xendit.cards[0];
    fillBilling = true;
  } else if (info.menuItemId === 'fill-paypal-success') {
    cardToFill = DEFAULT_PRESETS.paypal.cards[0];
    fillBilling = true;
  } else if (info.menuItemId === 'fill-paypal-wallet') {
    cardToFill = DEFAULT_PRESETS.paypal.cards.find((c) => c.type === 'wallet_login');
    fillBilling = false;
  } else if (info.menuItemId === 'fill-billing-only') {
    fillBilling = true;
  }

  if (cardToFill || fillBilling) {
    try {
      await chrome.tabs.sendMessage(tab.id, {
        action: 'FILL_FORM',
        payload: {
          card: cardToFill,
          billing: billing,
          paypalSandbox: paypalSandbox,
          includeBilling: fillBilling
        }
      });
    } catch (e) {
      console.warn('[PG Quick-Fill] Failed to send message to tab:', e);
    }
  }
});
