/**
 * Payment Gateway Quick-Fill - Popup Logic
 * Coordinates gateway selection, scenario presets, custom cards,
 * billing settings, and form fill messaging to the active tab.
 */

document.addEventListener('DOMContentLoaded', async () => {
  // DOM Elements
  const gatewayTabsContainer = document.getElementById('gateway-tabs');
  const cardSelector = document.getElementById('card-selector');
  const virtualCard = document.getElementById('virtual-card');
  const cardGatewayBadge = document.getElementById('card-gateway-badge');
  const cardScenarioBadge = document.getElementById('card-scenario-badge');
  const cardNumberDisplay = document.getElementById('card-number-display');
  const cardExpiryDisplay = document.getElementById('card-expiry-display');
  const cardCvcDisplay = document.getElementById('card-cvc-display');
  const cardHolderDisplay = document.getElementById('card-holder-display');
  const cardDescription = document.getElementById('card-description');

  const copyCardNumberBtn = document.getElementById('copy-card-number');
  const copyExpiryBtn = document.getElementById('copy-expiry');
  const copyCvcBtn = document.getElementById('copy-cvc');

  // Card vs Wallet Login vs Empty Gateway Preview Views
  const cardFieldsView = document.getElementById('card-fields-view');
  const walletLoginView = document.getElementById('wallet-login-view');
  const emptyGatewayView = document.getElementById('empty-gateway-view');
  const btnAddCardForGateway = document.getElementById('btn-add-card-for-gateway');
  const walletEmailDisplay = document.getElementById('wallet-email-display');
  const walletPasswordDisplay = document.getElementById('wallet-password-display');
  const copyWalletEmailBtn = document.getElementById('copy-wallet-email');
  const copyWalletPasswordBtn = document.getElementById('copy-wallet-password');
  const toggleWalletPwBtn = document.getElementById('toggle-wallet-pw');
  const btnEditPaypalSandbox = document.getElementById('btn-edit-paypal-sandbox');

  const toggleBilling = document.getElementById('toggle-billing');
  const billingSummaryLabel = document.getElementById('billing-summary-label');
  const btnFillForm = document.getElementById('btn-fill-form');
  const btnFillLabel = document.getElementById('btn-fill-label');
  const statusFeedback = document.getElementById('status-feedback');
  const statusIcon = document.getElementById('status-icon');
  const statusText = document.getElementById('status-text');

  // Modals
  const btnGatewayManager = document.getElementById('btn-gateway-manager');
  const gatewayModal = document.getElementById('gateway-modal');
  const closeGatewayModal = document.getElementById('close-gateway-modal');
  const customGatewayForm = document.getElementById('custom-gateway-form');
  const customGatewaysList = document.getElementById('custom-gateways-list');
  const customGatewaysCount = document.getElementById('custom-gateways-count');

  const btnCustomManager = document.getElementById('btn-custom-manager');
  const customModal = document.getElementById('custom-modal');
  const closeCustomModal = document.getElementById('close-custom-modal');
  const btnSaveCustomCard = document.getElementById('btn-save-custom-card');
  const customCardsList = document.getElementById('custom-cards-list');
  const customCardsCount = document.getElementById('custom-cards-count');
  const newCardGatewaySelect = document.getElementById('new-card-gateway');

  const btnBillingManager = document.getElementById('btn-billing-manager');
  const billingModal = document.getElementById('billing-modal');
  const closeBillingModal = document.getElementById('close-billing-modal');
  const billingForm = document.getElementById('billing-form');

  const paypalSandboxModal = document.getElementById('paypal-sandbox-modal');
  const closePaypalModal = document.getElementById('close-paypal-modal');
  const paypalSandboxForm = document.getElementById('paypal-sandbox-form');

  // Application State
  let currentGateway = 'stripe';
  let currentCard = null;
  let customGateways = [];
  let customCards = [];
  let billingDetails = DEFAULT_BILLING;
  let paypalSandboxAccount = DEFAULT_PAYPAL_SANDBOX;
  let fillBillingEnabled = true;
  let showWalletPassword = false;

  // Helper: Get combined built-in + custom gateways
  function getAllGateways() {
    const builtIn = Object.keys(DEFAULT_PRESETS).map((key) => ({
      id: key,
      name: key === 'generic' ? 'Generic' : DEFAULT_PRESETS[key].name,
      fullName: DEFAULT_PRESETS[key].name,
      badge: DEFAULT_PRESETS[key].badge,
      color: DEFAULT_PRESETS[key].color,
      isCustom: false
    }));

    const userAdded = customGateways.map((gw) => ({
      ...gw,
      fullName: gw.name,
      isCustom: true
    }));

    return [...builtIn, ...userAdded];
  }

  function getGatewayInfo(gatewayId) {
    if (DEFAULT_PRESETS[gatewayId]) {
      return { id: gatewayId, ...DEFAULT_PRESETS[gatewayId], isCustom: false };
    }
    const foundCustom = customGateways.find((g) => g.id === gatewayId);
    if (foundCustom) {
      return { ...foundCustom, isCustom: true };
    }
    return { id: gatewayId, name: gatewayId, badge: 'Custom Gateway', color: '#8B5CF6', isCustom: true };
  }

  // 1. Initialize State from Storage
  async function init() {
    const data = await chrome.storage.local.get([
      'lastGateway',
      'lastCardId',
      'customGateways',
      'customCards',
      'billingDetails',
      'paypalSandboxAccount',
      'fillBillingEnabled'
    ]);

    customGateways = data.customGateways || [];
    customCards = data.customCards || [];
    billingDetails = data.billingDetails || DEFAULT_BILLING;
    paypalSandboxAccount = data.paypalSandboxAccount || DEFAULT_PAYPAL_SANDBOX;
    fillBillingEnabled = data.fillBillingEnabled !== undefined ? data.fillBillingEnabled : true;

    const requestedGw = data.lastGateway || 'stripe';
    const gwExists = Boolean(DEFAULT_PRESETS[requestedGw] || customGateways.some((g) => g.id === requestedGw));
    currentGateway = gwExists ? requestedGw : 'stripe';

    toggleBilling.checked = fillBillingEnabled;
    updateBillingSummary();

    renderGatewayTabs();
    populateCardSelector(data.lastCardId);
  }

  // Render dynamic gateway tabs + "+ Gateway" pill
  function renderGatewayTabs() {
    gatewayTabsContainer.innerHTML = '';

    const gateways = getAllGateways();
    gateways.forEach((gw) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `tab-btn${gw.id === currentGateway ? ' active' : ''}`;
      btn.dataset.gateway = gw.id;
      btn.innerHTML = `<span class="tab-dot" style="background-color: ${escapeHtml(gw.color || '#8B5CF6')}"></span> ${escapeHtml(gw.name)}`;

      btn.addEventListener('click', async () => {
        currentGateway = gw.id;
        await chrome.storage.local.set({ lastGateway: currentGateway });
        renderGatewayTabs();
        populateCardSelector(null);
        if (currentCard) {
          await chrome.storage.local.set({ lastCardId: currentCard.id });
        }
      });

      gatewayTabsContainer.appendChild(btn);
    });

    // Inline "+ Gateway" pill button
    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'tab-btn add-gateway-tab';
    addBtn.title = 'Add New Custom Gateway';
    addBtn.textContent = '+ Gateway';
    addBtn.addEventListener('click', openGatewayModal);
    gatewayTabsContainer.appendChild(addBtn);
  }

  // 2. Populate Card Dropdown based on Gateway + Custom Cards
  function populateCardSelector(preferredCardId) {
    cardSelector.innerHTML = '';

    const presetGateway = DEFAULT_PRESETS[currentGateway];
    const defaultCards = presetGateway ? presetGateway.cards : [];
    const gatewayInfo = getGatewayInfo(currentGateway);

    // Filter user's custom cards for this gateway
    const matchingCustomCards = customCards.filter((c) => {
      if (currentGateway === 'generic') return true;
      if (presetGateway) return c.gateway === currentGateway || c.gateway === 'generic';
      return c.gateway === currentGateway;
    });

    // Preset Scenarios Group (only if built-in gateway)
    if (defaultCards.length > 0) {
      const presetGroup = document.createElement('optgroup');
      presetGroup.label = `${gatewayInfo.name} Presets`;
      defaultCards.forEach((card) => {
        const opt = document.createElement('option');
        opt.value = card.id;
        const suffix = card.badge || (card.number ? card.number.slice(-4) : 'Sandbox');
        opt.textContent = `${card.name} (${suffix})`;
        presetGroup.appendChild(opt);
      });
      cardSelector.appendChild(presetGroup);
    }

    // Custom Cards Group (if any)
    if (matchingCustomCards.length > 0) {
      const customGroup = document.createElement('optgroup');
      customGroup.label = presetGateway ? 'Custom User Cards' : `${gatewayInfo.name} Cards`;
      matchingCustomCards.forEach((card) => {
        const opt = document.createElement('option');
        opt.value = card.id;
        opt.textContent = `★ ${card.name} (${card.number.slice(-4)})`;
        customGroup.appendChild(opt);
      });
      cardSelector.appendChild(customGroup);
    }

    // Select preferred card (if valid for current gateway) or default to first
    let targetCard = null;
    if (preferredCardId) {
      const candidate = findCardById(preferredCardId);
      const belongsHere =
        candidate &&
        (defaultCards.some((c) => c.id === candidate.id) ||
          matchingCustomCards.some((c) => c.id === candidate.id));
      if (belongsHere) targetCard = candidate;
    }
    if (!targetCard && defaultCards.length > 0) {
      targetCard = defaultCards[0];
    }
    if (!targetCard && matchingCustomCards.length > 0) {
      targetCard = matchingCustomCards[0];
    }

    if (targetCard) {
      cardSelector.value = targetCard.id;
      displayCard(targetCard);
    } else {
      currentCard = null;
      const emptyOpt = document.createElement('option');
      emptyOpt.value = '';
      emptyOpt.textContent = `No cards in ${gatewayInfo.name} yet`;
      cardSelector.appendChild(emptyOpt);
      displayEmptyGateway(gatewayInfo);
    }
  }

  function displayEmptyGateway(gatewayInfo) {
    cardFieldsView.classList.add('hidden');
    walletLoginView.classList.add('hidden');
    emptyGatewayView.classList.remove('hidden');

    cardGatewayBadge.textContent = gatewayInfo.badge || gatewayInfo.name;
    cardScenarioBadge.textContent = 'Empty';
    cardScenarioBadge.className = 'badge badge-scenario';
    cardScenarioBadge.style.color = '#94A3B8';
    cardScenarioBadge.style.borderColor = 'rgba(148, 163, 184, 0.4)';

    cardDescription.textContent = `Add a test card to start using ${gatewayInfo.name}.`;
    btnFillLabel.textContent = 'Add a Test Card First';
    btnFillForm.disabled = true;
  }

  // 3. Find card by ID in presets or custom cards
  function findCardById(cardId) {
    for (const key of Object.keys(DEFAULT_PRESETS)) {
      const found = DEFAULT_PRESETS[key].cards.find((c) => c.id === cardId);
      if (found) return found;
    }
    return customCards.find((c) => c.id === cardId) || null;
  }

  // 4. Render Virtual Card Display
  function displayCard(card) {
    if (!card) return;
    currentCard = card;
    emptyGatewayView.classList.add('hidden');
    btnFillForm.disabled = false;

    // Badges & Colors
    const gatewayInfo = getGatewayInfo(card.gateway || currentGateway);
    cardGatewayBadge.textContent = gatewayInfo.badge || gatewayInfo.name;

    // Scenario badge styling
    cardScenarioBadge.textContent = card.badge || card.scenario || 'Test';
    cardScenarioBadge.className = 'badge badge-scenario';
    if (card.scenario === 'success') {
      cardScenarioBadge.style.color = '#34D399';
      cardScenarioBadge.style.borderColor = 'rgba(16, 185, 129, 0.4)';
    } else if (card.scenario === 'insufficient_funds' || card.scenario === 'declined') {
      cardScenarioBadge.style.color = '#FB7185';
      cardScenarioBadge.style.borderColor = 'rgba(244, 63, 94, 0.4)';
    } else if (card.scenario === '3ds') {
      cardScenarioBadge.style.color = '#FBBF24';
      cardScenarioBadge.style.borderColor = 'rgba(245, 158, 11, 0.4)';
    } else if (card.scenario === 'wallet') {
      cardScenarioBadge.style.color = '#38BDF8';
      cardScenarioBadge.style.borderColor = 'rgba(56, 189, 248, 0.4)';
    } else {
      cardScenarioBadge.style.color = '#A78BFA';
      cardScenarioBadge.style.borderColor = 'rgba(167, 139, 250, 0.4)';
    }

    if (card.type === 'wallet_login') {
      cardFieldsView.classList.add('hidden');
      walletLoginView.classList.remove('hidden');
      btnFillLabel.textContent = 'Fill PayPal Sandbox Login';
      renderWalletCredentials();
    } else {
      walletLoginView.classList.add('hidden');
      cardFieldsView.classList.remove('hidden');
      btnFillLabel.textContent = 'Fill Checkout Form';

      // Numbers & text
      cardNumberDisplay.textContent = formatCardNumber(card.number);
      const expYY = card.expYear ? (card.expYear.length === 4 ? card.expYear.slice(2) : card.expYear) : '30';
      cardExpiryDisplay.textContent = `${(card.expMonth || '12').padStart(2, '0')}/${expYY}`;
      cardCvcDisplay.textContent = card.cvc || '123';
      cardHolderDisplay.textContent = card.cardholder || billingDetails.fullName || 'Alex Developer';
    }

    cardDescription.textContent = card.description || 'Developer test card preset';
  }

  function renderWalletCredentials() {
    walletEmailDisplay.textContent = paypalSandboxAccount.email || '';
    const pw = paypalSandboxAccount.password || '';
    walletPasswordDisplay.textContent = showWalletPassword ? pw : '•'.repeat(Math.max(8, Math.min(16, pw.length)));
  }

  function formatCardNumber(num) {
    const raw = String(num).replace(/\s+/g, '');
    return raw.replace(/(\d{4})/g, '$1 ').trim();
  }

  function updateBillingSummary() {
    if (!billingDetails) return;
    const name = billingDetails.fullName || `${billingDetails.firstName} ${billingDetails.lastName}`.trim() || 'Alex Dev';
    const loc = `${billingDetails.city || 'SF'}, ${billingDetails.state || 'CA'}`;
    billingSummaryLabel.textContent = `${name} • ${loc}`;
  }

  // 5. Card Selector Change Handler
  cardSelector.addEventListener('change', async (e) => {
    const card = findCardById(e.target.value);
    if (card) {
      displayCard(card);
      await chrome.storage.local.set({ lastCardId: card.id });
    }
  });

  // 7. Clipboard Copy Handlers with Animation
  function copyToClipboard(text, btnElement) {
    navigator.clipboard.writeText(text).then(() => {
      const originalHTML = btnElement.innerHTML;
      btnElement.innerHTML = `<span style="color:#10B981;font-size:11px;font-weight:bold;">✓</span>`;
      setTimeout(() => {
        btnElement.innerHTML = originalHTML;
      }, 1000);
    });
  }

  copyCardNumberBtn.addEventListener('click', () => {
    if (currentCard && currentCard.number) {
      copyToClipboard(currentCard.number.replace(/\s+/g, ''), copyCardNumberBtn);
    }
  });

  copyExpiryBtn.addEventListener('click', () => {
    if (currentCard && currentCard.expMonth && currentCard.expYear) {
      const expYY = currentCard.expYear.length === 4 ? currentCard.expYear.slice(2) : currentCard.expYear;
      copyToClipboard(`${currentCard.expMonth.padStart(2, '0')}/${expYY}`, copyExpiryBtn);
    }
  });

  copyCvcBtn.addEventListener('click', () => {
    if (currentCard && currentCard.cvc) copyToClipboard(currentCard.cvc, copyCvcBtn);
  });

  copyWalletEmailBtn.addEventListener('click', () => {
    if (paypalSandboxAccount.email) copyToClipboard(paypalSandboxAccount.email, copyWalletEmailBtn);
  });

  copyWalletPasswordBtn.addEventListener('click', () => {
    if (paypalSandboxAccount.password) copyToClipboard(paypalSandboxAccount.password, copyWalletPasswordBtn);
  });

  toggleWalletPwBtn.addEventListener('click', () => {
    showWalletPassword = !showWalletPassword;
    renderWalletCredentials();
  });

  // 8. Billing Toggle Handler
  toggleBilling.addEventListener('change', async (e) => {
    fillBillingEnabled = e.target.checked;
    await chrome.storage.local.set({ fillBillingEnabled });
  });

  // 9. Resolve Target Tab (supports normal toolbar popup AND detached/test tab mode)
  async function resolveTargetTab() {
    const params = new URLSearchParams(window.location.search);
    const explicitTabId = params.get('targetTabId');
    if (explicitTabId) {
      try {
        return await chrome.tabs.get(parseInt(explicitTabId, 10));
      } catch (e) {
        // Fallback if explicit tab closed
      }
    }

    const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (activeTab && activeTab.url && !activeTab.url.startsWith('chrome-extension://')) {
      return activeTab;
    }

    // Fallback when popup.html itself is opened inside a browser tab (e.g. detached or E2E testing)
    const webTabs = await chrome.tabs.query({ url: ['http://*/*', 'https://*/*', 'file://*/*'] });
    const targetUrlHint = params.get('targetUrl');
    if (targetUrlHint) {
      const matched = webTabs.find((t) => t.url && t.url.includes(targetUrlHint));
      if (matched) return matched;
    }

    webTabs.sort((a, b) => (b.lastAccessed || 0) - (a.lastAccessed || 0));
    return webTabs[0] || activeTab;
  }

  // Primary Action: Fill Checkout Form in Active Tab
  btnFillForm.addEventListener('click', async () => {
    if (!currentCard) return;

    btnFillForm.disabled = true;
    showStatus('Scanning & populating checkout form...', 'warning');

    try {
      const activeTab = await resolveTargetTab();

      if (!activeTab || !activeTab.id) {
        showStatus('No active browser tab found.', 'error');
        btnFillForm.disabled = false;
        return;
      }

      // Check if URL is supported
      const tabUrl = activeTab.url || '';
      if (
        tabUrl.startsWith('chrome://') ||
        tabUrl.startsWith('edge://') ||
        tabUrl.startsWith('chrome-extension://')
      ) {
        showStatus('Cannot fill browser system/extension pages.', 'error');
        btnFillForm.disabled = false;
        return;
      }

      const payload = {
        card: currentCard,
        billing: billingDetails,
        paypalSandbox: paypalSandboxAccount,
        includeBilling: fillBillingEnabled
      };

      // Try sending message to existing content script
      chrome.tabs.sendMessage(activeTab.id, { action: 'FILL_FORM', payload }, async (response) => {
        const lastErr = chrome.runtime.lastError;

        if (lastErr) {
          // Content script not yet injected into this tab; inject dynamically
          console.warn('[PG Quick-Fill] Injecting content script on the fly...', lastErr.message);
          try {
            await chrome.scripting.executeScript({
              target: { tabId: activeTab.id, allFrames: true },
              files: ['content.js']
            });

            // Retry message send after brief injection delay
            setTimeout(() => {
              chrome.tabs.sendMessage(activeTab.id, { action: 'FILL_FORM', payload }, (retryRes) => {
                handleFillResponse(retryRes);
                btnFillForm.disabled = false;
              });
            }, 100);
          } catch (scriptErr) {
            console.error('[PG Quick-Fill] Injection error:', scriptErr);
            showStatus('Cannot access page. Please reload the target checkout page.', 'error');
            btnFillForm.disabled = false;
          }
        } else {
          handleFillResponse(response);
          btnFillForm.disabled = false;
        }
      });
    } catch (err) {
      console.error('[PG Quick-Fill] Fill error:', err);
      showStatus('Error communicating with checkout tab.', 'error');
      btnFillForm.disabled = false;
    }
  });

  function handleFillResponse(response) {
    if (response && response.success) {
      const fieldsList = response.filledFields.slice(0, 3).join(', ') + (response.filledFields.length > 3 ? ` +${response.filledFields.length - 3} more` : '');
      showStatus(`Filled ${response.filledCount} field${response.filledCount > 1 ? 's' : ''} (${fieldsList})`, 'success');
    } else {
      showStatus('No matching checkout inputs detected. Try copying card details above.', 'warning');
    }
  }

  function showStatus(message, type = 'success') {
    statusFeedback.className = `status-box ${type}`;
    statusText.textContent = message;
    if (type === 'success') {
      statusIcon.textContent = '✓';
    } else if (type === 'warning') {
      statusIcon.textContent = 'ℹ';
    } else {
      statusIcon.textContent = '⚠';
    }
    statusFeedback.classList.remove('hidden');
  }

  // 10. Custom Cards Modal Management
  function populateGatewaySelect(preferredGatewayId) {
    newCardGatewaySelect.innerHTML = '';
    const gateways = getAllGateways();
    gateways.forEach((gw) => {
      const opt = document.createElement('option');
      opt.value = gw.id;
      opt.textContent = gw.id === 'generic' ? 'Generic / Any' : gw.name;
      newCardGatewaySelect.appendChild(opt);
    });
    if (preferredGatewayId) {
      newCardGatewaySelect.value = preferredGatewayId;
    }
  }

  function openCustomCardsModal(preferredGatewayId) {
    populateGatewaySelect(preferredGatewayId || currentGateway);
    renderCustomCardsList();
    customModal.classList.remove('hidden');
  }

  btnCustomManager.addEventListener('click', () => {
    openCustomCardsModal(currentGateway);
  });

  btnAddCardForGateway.addEventListener('click', () => {
    openCustomCardsModal(currentGateway);
  });

  closeCustomModal.addEventListener('click', () => {
    customModal.classList.add('hidden');
  });

  btnSaveCustomCard.addEventListener('click', async (e) => {
    e.preventDefault();
    const nameInput = document.getElementById('new-card-name');
    const numInput = document.getElementById('new-card-number');
    const gatewaySelect = document.getElementById('new-card-gateway');
    const monthInput = document.getElementById('new-card-exp-month');
    const yearInput = document.getElementById('new-card-exp-year');
    const cvcInput = document.getElementById('new-card-cvc');
    const holderInput = document.getElementById('new-card-holder');
    const zipInput = document.getElementById('new-card-zip');
    const descInput = document.getElementById('new-card-desc');

    if (!nameInput.value.trim() || !numInput.value.trim()) {
      alert('Please enter a Card Scenario Name and Card Number.');
      return;
    }

    const newCard = {
      id: `custom-${Date.now()}`,
      gateway: gatewaySelect.value,
      name: nameInput.value.trim(),
      number: numInput.value.trim(),
      expMonth: monthInput.value.trim() || '12',
      expYear: yearInput.value.trim() || '30',
      cvc: cvcInput.value.trim() || '123',
      cardholder: holderInput.value.trim() || 'Alex Developer',
      zip: zipInput.value.trim() || '90210',
      scenario: 'custom',
      badge: 'Custom',
      description: descInput.value.trim() || 'User custom test card'
    };

    customCards.push(newCard);
    await chrome.storage.local.set({ customCards });

    // Reset inputs
    nameInput.value = '';
    numInput.value = '';
    descInput.value = '';

    renderCustomCardsList();

    // If currently on matching gateway tab, refresh dropdown and select this card
    if (currentGateway === newCard.gateway || currentGateway === 'generic' || newCard.gateway === 'generic') {
      populateCardSelector(newCard.id);
      displayCard(newCard);
      await chrome.storage.local.set({ lastCardId: newCard.id });
    }

    showStatus(`Saved custom card "${newCard.name}"!`, 'success');
  });

  function renderCustomCardsList() {
    customCardsList.innerHTML = '';
    customCardsCount.textContent = customCards.length;

    if (customCards.length === 0) {
      customCardsList.innerHTML = `<div style="color:var(--text-muted);font-size:11px;padding:6px;">No custom cards saved yet.</div>`;
      return;
    }

    customCards.forEach((c) => {
      const gwInfo = getGatewayInfo(c.gateway || 'generic');
      const item = document.createElement('div');
      item.className = 'custom-card-item';
      item.innerHTML = `
        <div class="custom-card-item-info">
          <span class="custom-card-item-title">${escapeHtml(c.name)} <small style="color:var(--accent-cyan);text-transform:uppercase;">[${escapeHtml(gwInfo.name)}]</small></span>
          <span class="custom-card-item-sub">${formatCardNumber(c.number)} • Exp ${c.expMonth}/${c.expYear}</span>
        </div>
        <button class="delete-card-btn" data-id="${c.id}" title="Delete Card">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
        </button>
      `;

      item.querySelector('.delete-card-btn').addEventListener('click', async (e) => {
        const idToDelete = e.currentTarget.dataset.id;
        customCards = customCards.filter((card) => card.id !== idToDelete);
        await chrome.storage.local.set({ customCards });
        renderCustomCardsList();
        populateCardSelector(null);
      });

      customCardsList.appendChild(item);
    });
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // 11. Custom Gateways Modal Management
  function openGatewayModal() {
    renderCustomGatewaysList();
    gatewayModal.classList.remove('hidden');
  }

  btnGatewayManager.addEventListener('click', openGatewayModal);

  closeGatewayModal.addEventListener('click', () => {
    gatewayModal.classList.add('hidden');
  });

  customGatewayForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const gwNameInput = document.getElementById('new-gateway-name');
    const gwColorInput = document.getElementById('new-gateway-color');
    const gwBadgeInput = document.getElementById('new-gateway-badge');

    const initCardName = document.getElementById('init-card-name');
    const initCardNum = document.getElementById('init-card-number');
    const initCardMonth = document.getElementById('init-card-month');
    const initCardYear = document.getElementById('init-card-year');
    const initCardCvc = document.getElementById('init-card-cvc');

    const name = gwNameInput.value.trim();
    if (!name) {
      alert('Please enter a Gateway Name.');
      return;
    }

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'custom';
    const gwId = `gw-${slug}-${Date.now().toString(36)}`;
    const newGateway = {
      id: gwId,
      name: name,
      badge: gwBadgeInput.value.trim() || `${name} Test`,
      color: gwColorInput.value || '#8B5CF6'
    };

    customGateways.push(newGateway);
    await chrome.storage.local.set({ customGateways });

    let createdCardId = null;
    if (initCardNum.value.trim()) {
      const initialCard = {
        id: `custom-${Date.now()}`,
        gateway: gwId,
        name: initCardName.value.trim() || `${name} Test Card`,
        number: initCardNum.value.trim(),
        expMonth: initCardMonth.value.trim() || '12',
        expYear: initCardYear.value.trim() || '30',
        cvc: initCardCvc.value.trim() || '123',
        cardholder: billingDetails.fullName || 'Alex Developer',
        zip: billingDetails.postalCode || '90210',
        scenario: 'success',
        badge: 'Success',
        description: `Custom test card for ${name}`
      };
      customCards.push(initialCard);
      createdCardId = initialCard.id;
      await chrome.storage.local.set({ customCards });
    }

    // Reset form & switch to the new gateway tab
    customGatewayForm.reset();
    gwColorInput.value = '#8B5CF6';

    currentGateway = gwId;
    await chrome.storage.local.set({
      lastGateway: currentGateway,
      ...(createdCardId ? { lastCardId: createdCardId } : {})
    });

    renderGatewayTabs();
    renderCustomGatewaysList();
    populateCardSelector(createdCardId);
    gatewayModal.classList.add('hidden');
    showStatus(`Added gateway "${name}"!`, 'success');
  });

  function renderCustomGatewaysList() {
    customGatewaysList.innerHTML = '';
    customGatewaysCount.textContent = customGateways.length;

    if (customGateways.length === 0) {
      customGatewaysList.innerHTML = `<div style="color:var(--text-muted);font-size:11px;padding:6px;">No custom gateways added yet.</div>`;
      return;
    }

    customGateways.forEach((gw) => {
      const cardCount = customCards.filter((c) => c.gateway === gw.id).length;
      const item = document.createElement('div');
      item.className = 'custom-card-item';
      item.innerHTML = `
        <div class="custom-card-item-info">
          <span class="custom-card-item-title">
            <span class="gateway-dot-inline" style="background-color: ${escapeHtml(gw.color || '#8B5CF6')}"></span>
            ${escapeHtml(gw.name)}
          </span>
          <span class="custom-card-item-sub">${escapeHtml(gw.badge || gw.name)} • ${cardCount} card${cardCount === 1 ? '' : 's'}</span>
        </div>
        <button class="delete-card-btn" data-id="${gw.id}" title="Delete Gateway">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
        </button>
      `;

      item.querySelector('.delete-card-btn').addEventListener('click', async (e) => {
        const idToDelete = e.currentTarget.dataset.id;
        customGateways = customGateways.filter((g) => g.id !== idToDelete);
        customCards = customCards.filter((c) => c.gateway !== idToDelete);
        await chrome.storage.local.set({ customGateways, customCards });

        if (currentGateway === idToDelete) {
          currentGateway = 'stripe';
          await chrome.storage.local.set({ lastGateway: currentGateway });
        }

        renderGatewayTabs();
        renderCustomGatewaysList();
        populateCardSelector(null);
      });

      customGatewaysList.appendChild(item);
    });
  }

  // 12. Billing Manager Modal Management
  btnBillingManager.addEventListener('click', () => {
    // Populate form with current billing state
    document.getElementById('billing-fname').value = billingDetails.firstName || '';
    document.getElementById('billing-lname').value = billingDetails.lastName || '';
    document.getElementById('billing-email').value = billingDetails.email || '';
    document.getElementById('billing-phone').value = billingDetails.phone || '';
    document.getElementById('billing-addr1').value = billingDetails.address1 || '';
    document.getElementById('billing-addr2').value = billingDetails.address2 || '';
    document.getElementById('billing-city').value = billingDetails.city || '';
    document.getElementById('billing-state').value = billingDetails.state || '';
    document.getElementById('billing-zip').value = billingDetails.postalCode || '';
    document.getElementById('billing-country').value = billingDetails.countryName || billingDetails.country || '';

    billingModal.classList.remove('hidden');
  });

  closeBillingModal.addEventListener('click', () => {
    billingModal.classList.add('hidden');
  });

  billingForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fname = document.getElementById('billing-fname').value.trim();
    const lname = document.getElementById('billing-lname').value.trim();

    billingDetails = {
      firstName: fname,
      lastName: lname,
      fullName: `${fname} ${lname}`.trim(),
      email: document.getElementById('billing-email').value.trim(),
      phone: document.getElementById('billing-phone').value.trim(),
      address1: document.getElementById('billing-addr1').value.trim(),
      address2: document.getElementById('billing-addr2').value.trim(),
      city: document.getElementById('billing-city').value.trim(),
      state: document.getElementById('billing-state').value.trim(),
      postalCode: document.getElementById('billing-zip').value.trim(),
      country: 'US',
      countryName: document.getElementById('billing-country').value.trim() || 'United States'
    };

    await chrome.storage.local.set({ billingDetails });
    updateBillingSummary();
    billingModal.classList.add('hidden');
    showStatus('Billing settings updated!', 'success');
  });

  // 13. PayPal Sandbox Buyer Credentials Modal
  btnEditPaypalSandbox.addEventListener('click', () => {
    document.getElementById('paypal-sb-email').value = paypalSandboxAccount.email || '';
    document.getElementById('paypal-sb-password').value = paypalSandboxAccount.password || '';
    paypalSandboxModal.classList.remove('hidden');
  });

  closePaypalModal.addEventListener('click', () => {
    paypalSandboxModal.classList.add('hidden');
  });

  paypalSandboxForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    paypalSandboxAccount = {
      email: document.getElementById('paypal-sb-email').value.trim(),
      password: document.getElementById('paypal-sb-password').value
    };
    await chrome.storage.local.set({ paypalSandboxAccount });
    renderWalletCredentials();
    paypalSandboxModal.classList.add('hidden');
    showStatus('PayPal Sandbox credentials saved!', 'success');
  });

  // Close modals when clicking outside modal-dialog
  window.addEventListener('click', (e) => {
    if (e.target === gatewayModal) gatewayModal.classList.add('hidden');
    if (e.target === customModal) customModal.classList.add('hidden');
    if (e.target === billingModal) billingModal.classList.add('hidden');
    if (e.target === paypalSandboxModal) paypalSandboxModal.classList.add('hidden');
  });

  // Keyboard shortcut: Press Enter to trigger fill
  window.addEventListener('keydown', (e) => {
    if (
      e.key === 'Enter' &&
      !gatewayModal.contains(e.target) &&
      !customModal.contains(e.target) &&
      !billingModal.contains(e.target) &&
      !paypalSandboxModal.contains(e.target)
    ) {
      btnFillForm.click();
    }
  });

  // Run initial setup
  await init();
});
