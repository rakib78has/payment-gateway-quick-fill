/**
 * Payment Gateway Quick-Fill - Content Script
 * Intelligently detects and populates checkout and payment gateway inputs
 * across standard DOM elements and accessible iframes.
 */

(() => {
  // Prevent duplicate execution within the same frame context
  if (window.__PG_QUICK_FILL_LOADED__) return;
  window.__PG_QUICK_FILL_LOADED__ = true;

  console.log('[PG Quick-Fill] Content script initialized in frame:', window.location.href);

  // Field definitions and selector heuristics
  const HEURISTICS = {
    // 1. Credit / Debit Card Number
    cardNumber: {
      selectors: [
        'input[data-elements-stable-field-name="cardNumber"]',
        'input[autocomplete="cc-number"]',
        'input[name="cardnumber" i]',
        'input[name="card-number" i]',
        'input[name="card_number" i]',
        'input[name="cc_number" i]',
        'input[name="ccnum" i]',
        'input[name="creditcard" i]',
        'input[name="cardNumber" i]',
        'input[id="cardnumber" i]',
        'input[id="card-number" i]',
        'input[id="card_number" i]',
        'input[id="cc-number" i]',
        'input[id="credit-card" i]',
        'input[name="credit-card-number" i]',
        'input[id="credit-card-number" i]',
        'input[data-card-field-type="number" i]'
      ],
      placeholderPatterns: [/card\s*(number|no|digits)/i, /1234\s*1234/i, /4242\s*4242/i, /nomor\s*kartu/i],
      labelPatterns: [/card\s*number/i, /credit\s*card/i, /debit\s*card/i, /nomor\s*kartu/i, /kartu\s*kredit/i]
    },

    // 2. Combined Expiry (MM/YY or MM/YYYY)
    cardExpiryCombined: {
      selectors: [
        'input[data-elements-stable-field-name="cardExpiry"]',
        'input[autocomplete="cc-exp"]',
        'input[name="exp" i]:not([name*="month" i]):not([name*="year" i])',
        'input[name="expiry" i]',
        'input[name="card_expiry" i]',
        'input[name="card_exp" i]',
        'input[name="ccexp" i]',
        'input[id="expiry" i]',
        'input[id="card-expiry" i]',
        'input[id="card_expiry" i]',
        'input[id="cc-exp" i]',
        'input[name="expiration" i]',
        'input[id="expiration" i]',
        'input[data-card-field-type="expiry" i]'
      ],
      placeholderPatterns: [/MM\s*\/\s*YY/i, /MM\s*\/\s*YYYY/i, /MM\s*YY/i, /valid\s*thru/i, /expired/i, /kadaluarsa/i],
      labelPatterns: [/expir/i, /valid\s*thru/i, /masa\s*berlaku/i]
    },

    // 3. Expiry Month (separate field)
    cardExpMonth: {
      selectors: [
        'input[autocomplete="cc-exp-month"]',
        'select[autocomplete="cc-exp-month"]',
        'input[name="exp_month" i]',
        'input[name="expmonth" i]',
        'input[name="card_month" i]',
        'input[name="card_exp_month" i]',
        'input[name="cc_month" i]',
        'select[name*="exp_month" i]',
        'select[name*="expmonth" i]',
        'select[name*="card_month" i]',
        'select[name*="cc_month" i]',
        'input[id*="exp_month" i]',
        'input[id*="exp-month" i]',
        'select[id*="exp-month" i]'
      ],
      placeholderPatterns: [/^(MM|Month)$/i, /bulan/i],
      labelPatterns: [/exp.*month/i, /expiration\s*month/i, /bulan\s*kadaluarsa/i]
    },

    // 4. Expiry Year (separate field)
    cardExpYear: {
      selectors: [
        'input[autocomplete="cc-exp-year"]',
        'select[autocomplete="cc-exp-year"]',
        'input[name="exp_year" i]',
        'input[name="expyear" i]',
        'input[name="card_year" i]',
        'input[name="card_exp_year" i]',
        'input[name="cc_year" i]',
        'select[name*="exp_year" i]',
        'select[name*="expyear" i]',
        'select[name*="card_year" i]',
        'select[name*="cc_year" i]',
        'input[id*="exp_year" i]',
        'input[id*="exp-year" i]',
        'select[id*="exp-year" i]'
      ],
      placeholderPatterns: [/^(YY|YYYY|Year)$/i, /tahun/i],
      labelPatterns: [/exp.*year/i, /expiration\s*year/i, /tahun\s*kadaluarsa/i]
    },

    // 5. CVC / CVV / Security Code
    cardCvc: {
      selectors: [
        'input[data-elements-stable-field-name="cardCvc"]',
        'input[autocomplete="cc-csc"]',
        'input[name="cvc" i]',
        'input[name="cvv" i]',
        'input[name="security_code" i]',
        'input[name="security-code" i]',
        'input[name="card_cvc" i]',
        'input[name="card_cvv" i]',
        'input[name="cardcvv" i]',
        'input[name="cvn" i]',
        'input[id="cvc" i]',
        'input[id="cvv" i]',
        'input[id="security-code" i]',
        'input[id="cc-csc" i]',
        'input[data-card-field-type="cvv" i]'
      ],
      placeholderPatterns: [/cvc/i, /cvv/i, /security\s*code/i, /kode\s*keamanan/i, /^\s*123\s*$/i],
      labelPatterns: [/cvc/i, /cvv/i, /security\s*code/i, /verification\s*code/i, /kode\s*keamanan/i]
    },

    // 6. Cardholder Name
    cardholderName: {
      selectors: [
        'input[autocomplete="cc-name"]',
        'input[name="cardholder" i]',
        'input[name="cardholder_name" i]',
        'input[name="cardholder-name" i]',
        'input[name="name_on_card" i]',
        'input[name="card_name" i]',
        'input[name="ccname" i]',
        'input[id="cardholder-name" i]',
        'input[id="cardholder" i]',
        'input[id="name-on-card" i]',
        'input[name="cardholderName" i]',
        'input[id="cardholderName" i]',
        'input[data-card-field-type="name" i]'
      ],
      placeholderPatterns: [/name\s*on\s*card/i, /cardholder/i, /nama\s*pemegang\s*kartu/i],
      labelPatterns: [/name\s*on\s*card/i, /cardholder\s*name/i, /card\s*owner/i, /pemegang\s*kartu/i]
    },

    // 7. Postal / ZIP Code for Card or Billing
    postalCode: {
      selectors: [
        'input[data-elements-stable-field-name="postalCode"]',
        'input[autocomplete="postal-code"]',
        'input[name="postal" i]',
        'input[name="postal_code" i]',
        'input[name="postalcode" i]',
        'input[name="zip" i]',
        'input[name="zipcode" i]',
        'input[name="billing_zip" i]',
        'input[id="postal-code" i]',
        'input[id="zip" i]',
        'input[id="zipcode" i]'
      ],
      placeholderPatterns: [/postal/i, /zip\s*code/i, /kodepos/i, /kode\s*pos/i],
      labelPatterns: [/postal\s*code/i, /zip\s*code/i, /kode\s*pos/i]
    },

    // 8. Billing Full Name / First Name / Last Name
    fullName: {
      selectors: [
        'input[autocomplete="name"]',
        'input[name="fullname" i]',
        'input[name="billing_name" i]',
        'input[name="customer_name" i]',
        'input[id="billing-name" i]',
        'input[id="fullname" i]'
      ],
      placeholderPatterns: [/full\s*name/i, /nama\s*lengkap/i],
      labelPatterns: [/full\s*name/i, /billing\s*name/i, /customer\s*name/i]
    },

    firstName: {
      selectors: [
        'input[autocomplete="given-name"]',
        'input[name="firstname" i]',
        'input[name="first_name" i]',
        'input[name="fname" i]',
        'input[id="first-name" i]',
        'input[id="firstname" i]'
      ],
      placeholderPatterns: [/first\s*name/i, /nama\s*depan/i],
      labelPatterns: [/first\s*name/i, /given\s*name/i, /nama\s*depan/i]
    },

    lastName: {
      selectors: [
        'input[autocomplete="family-name"]',
        'input[name="lastname" i]',
        'input[name="last_name" i]',
        'input[name="lname" i]',
        'input[id="last-name" i]',
        'input[id="lastname" i]'
      ],
      placeholderPatterns: [/last\s*name/i, /surname/i, /nama\s*belakang/i],
      labelPatterns: [/last\s*name/i, /family\s*name/i, /nama\s*belakang/i]
    },

    // 9. Email
    email: {
      selectors: [
        'input[type="email"]',
        'input[autocomplete="email"]',
        'input[name="email" i]',
        'input[name="billing_email" i]',
        'input[id="email" i]',
        'input[id="billing-email" i]'
      ],
      placeholderPatterns: [/@/i, /email/i],
      labelPatterns: [/email\s*address/i, /e-mail/i, /surel/i]
    },

    // 10. Phone
    phone: {
      selectors: [
        'input[type="tel"]',
        'input[autocomplete="tel"]',
        'input[name="phone" i]',
        'input[name="telephone" i]',
        'input[name="mobile" i]',
        'input[name="billing_phone" i]',
        'input[id="phone" i]',
        'input[id="telephone" i]'
      ],
      placeholderPatterns: [/phone/i, /telephone/i, /mobile/i, /telepon/i, /nomor\s*hp/i],
      labelPatterns: [/phone/i, /telephone/i, /mobile\s*number/i, /telepon/i]
    },

    // 11. Street Address 1
    address1: {
      selectors: [
        'input[autocomplete="address-line1"]',
        'input[name="address1" i]',
        'input[name="address_1" i]',
        'input[name="street" i]',
        'input[name="street_address" i]',
        'input[name="billing_address1" i]',
        'input[id="address1" i]',
        'input[id="street" i]'
      ],
      placeholderPatterns: [/street\s*address/i, /address\s*line\s*1/i, /alamat/i],
      labelPatterns: [/address\s*line\s*1/i, /street\s*address/i, /alamat/i]
    },

    // 12. Address 2 / Suite
    address2: {
      selectors: [
        'input[autocomplete="address-line2"]',
        'input[name="address2" i]',
        'input[name="address_2" i]',
        'input[name="suite" i]',
        'input[name="apartment" i]',
        'input[name="apt" i]',
        'input[id="address2" i]',
        'input[id="suite" i]'
      ],
      placeholderPatterns: [/apt/i, /suite/i, /unit/i, /address\s*line\s*2/i],
      labelPatterns: [/address\s*line\s*2/i, /apt/i, /suite/i, /unit/i]
    },

    // 13. City
    city: {
      selectors: [
        'input[autocomplete="address-level2"]',
        'input[name="city" i]',
        'input[name="billing_city" i]',
        'input[id="city" i]',
        'input[id="billing-city" i]'
      ],
      placeholderPatterns: [/city/i, /town/i, /kota/i],
      labelPatterns: [/city/i, /suburb/i, /town/i, /kota/i]
    },

    // 14. State / Province
    state: {
      selectors: [
        'input[autocomplete="address-level1"]',
        'select[autocomplete="address-level1"]',
        'input[name="state" i]',
        'input[name="province" i]',
        'input[name="region" i]',
        'select[name="state" i]',
        'select[name="province" i]',
        'input[id="state" i]',
        'select[id="state" i]'
      ],
      placeholderPatterns: [/state/i, /province/i, /region/i, /provinsi/i],
      labelPatterns: [/state/i, /province/i, /region/i, /provinsi/i]
    },

    // 15. Country
    country: {
      selectors: [
        'select[autocomplete="country"]',
        'select[name="country" i]',
        'select[name="billing_country" i]',
        'input[autocomplete="country-name"]',
        'select[id="country" i]',
        'input[id="country" i]'
      ],
      placeholderPatterns: [/country/i, /negara/i],
      labelPatterns: [/country/i, /negara/i]
    },

    // 16. PayPal Sandbox Wallet Login Fields
    paypalLoginEmail: {
      selectors: [
        'input#login_email',
        'input[name="login_email" i]',
        'input#email',
        'input[name="email" i]',
        'input[autocomplete="username"]',
        'input[type="email"]'
      ],
      placeholderPatterns: [/email/i, /mobile/i],
      labelPatterns: [/email/i]
    },

    paypalLoginPassword: {
      selectors: [
        'input#login_password',
        'input[name="login_password" i]',
        'input#password',
        'input[name="password" i]',
        'input[autocomplete="current-password"]',
        'input[type="password"]'
      ],
      placeholderPatterns: [/password/i],
      labelPatterns: [/password/i]
    }
  };

  /**
   * Helper to inspect element's associated label text
   */
  function getElementLabelText(el) {
    let text = '';
    // Check if element has an ID with a <label for="id">
    if (el.id) {
      const label = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
      if (label) text += ' ' + label.innerText;
    }
    // Check closest parent label
    const parentLabel = el.closest('label');
    if (parentLabel) text += ' ' + parentLabel.innerText;

    // Check aria-label and aria-labelledby
    if (el.getAttribute('aria-label')) {
      text += ' ' + el.getAttribute('aria-label');
    }
    const labelledby = el.getAttribute('aria-labelledby');
    if (labelledby) {
      const labelEl = document.getElementById(labelledby);
      if (labelEl) text += ' ' + labelEl.innerText;
    }
    return text.trim();
  }

  /**
   * Find matching element across document using selectors and heuristics
   */
  function findElement(config, doc = document, visitedElements = new Set()) {
    // 1. Try explicit CSS selectors
    for (const sel of config.selectors) {
      try {
        const matches = doc.querySelectorAll(sel);
        for (const el of matches) {
          if (!visitedElements.has(el) && isVisible(el)) {
            return el;
          }
        }
      } catch (e) {
        // Ignore invalid selector in older browsers
      }
    }

    // 2. Try placeholder heuristics
    if (config.placeholderPatterns) {
      const inputs = doc.querySelectorAll('input:not([type="hidden"]), textarea');
      for (const input of inputs) {
        if (visitedElements.has(input) || !isVisible(input)) continue;
        const ph = input.getAttribute('placeholder') || '';
        for (const pattern of config.placeholderPatterns) {
          if (pattern.test(ph)) return input;
        }
      }
    }

    // 3. Try label heuristics
    if (config.labelPatterns) {
      const inputs = doc.querySelectorAll('input:not([type="hidden"]), select, textarea');
      for (const input of inputs) {
        if (visitedElements.has(input) || !isVisible(input)) continue;
        const labelText = getElementLabelText(input);
        for (const pattern of config.labelPatterns) {
          if (pattern.test(labelText)) return input;
        }
      }
    }

    return null;
  }

  /**
   * Check if an element is visible and interactable
   */
  function isVisible(el) {
    if (!el) return false;
    if (el.type === 'hidden' || el.disabled) return false;
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  /**
   * Universal value setter compatible with React / Vue / Angular / Vanilla
   */
  function setNativeValue(element, value) {
    if (!element) return false;

    // Handle SELECT element
    if (element.tagName === 'SELECT') {
      let matched = false;
      const lowerVal = String(value).toLowerCase().trim();
      for (let i = 0; i < element.options.length; i++) {
        const opt = element.options[i];
        if (
          opt.value.toLowerCase().trim() === lowerVal ||
          opt.text.toLowerCase().trim() === lowerVal ||
          opt.text.toLowerCase().includes(lowerVal) ||
          opt.value.toLowerCase().includes(lowerVal)
        ) {
          element.selectedIndex = i;
          matched = true;
          break;
        }
      }
      if (!matched && element.options.length > 0) {
        // Attempt first valid non-empty option
        for (let i = 0; i < element.options.length; i++) {
          if (element.options[i].value) {
            element.selectedIndex = i;
            matched = true;
            break;
          }
        }
      }
    } else {
      // Handle INPUT / TEXTAREA with React prototype setter bypass
      const valSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
      const protoSetter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), 'value')?.set;
      const setter = valSetter || protoSetter;

      if (setter) {
        setter.call(element, value);
      } else {
        element.value = value;
      }
    }

    // Trigger synthetic input/change/blur events so frameworks pick up the state
    element.dispatchEvent(new Event('focus', { bubbles: true, cancelable: true }));
    element.dispatchEvent(new Event('input', { bubbles: true, cancelable: true }));
    element.dispatchEvent(new Event('change', { bubbles: true, cancelable: true }));
    element.dispatchEvent(new Event('blur', { bubbles: true, cancelable: true }));

    // Apply quick visual flash
    highlightElement(element);
    return true;
  }

  /**
   * Subtle developer feedback animation on populated fields
   */
  function highlightElement(el) {
    const originalTransition = el.style.transition;
    const originalBoxShadow = el.style.boxShadow;
    const originalBorderColor = el.style.borderColor;

    el.style.transition = 'box-shadow 0.25s ease, border-color 0.25s ease';
    el.style.boxShadow = '0 0 0 3px rgba(16, 185, 129, 0.4)';
    el.style.borderColor = '#10B981';

    setTimeout(() => {
      el.style.boxShadow = originalBoxShadow;
      el.style.borderColor = originalBorderColor;
      setTimeout(() => {
        el.style.transition = originalTransition;
      }, 300);
    }, 1200);
  }

  /**
   * Main function to scan DOM (and accessible nested iframes) and fill values
   */
  function fillCheckoutForm(payload) {
    const { card, billing, paypalSandbox, includeBilling } = payload;
    const filledFields = [];
    const visitedElements = new Set();

    // Helper to run on a target document
    function processDocument(targetDoc) {
      // 0. PAYPAL WALLET / SANDBOX BUYER LOGIN FLOW
      if (card && card.type === 'wallet_login') {
        if (paypalSandbox && paypalSandbox.email) {
          const loginEmailEl = findElement(HEURISTICS.paypalLoginEmail, targetDoc, visitedElements);
          if (loginEmailEl) {
            visitedElements.add(loginEmailEl);
            setNativeValue(loginEmailEl, paypalSandbox.email);
            filledFields.push('PayPal Sandbox Email');
          }
        }
        if (paypalSandbox && paypalSandbox.password) {
          const loginPwEl = findElement(HEURISTICS.paypalLoginPassword, targetDoc, visitedElements);
          if (loginPwEl) {
            visitedElements.add(loginPwEl);
            setNativeValue(loginPwEl, paypalSandbox.password);
            filledFields.push('PayPal Sandbox Password');
          }
        }
        return;
      }

      // 1. CARD NUMBER
      if (card && card.number) {
        const cardNumEl = findElement(HEURISTICS.cardNumber, targetDoc, visitedElements);
        if (cardNumEl) {
          visitedElements.add(cardNumEl);
          // Check if field has maxlength of 16 (clean spaces if so)
          const maxLen = cardNumEl.getAttribute('maxlength');
          const cleanNumber = card.number.replace(/\s+/g, '');
          const valToSet = maxLen && parseInt(maxLen, 10) <= 16 ? cleanNumber : card.number;
          setNativeValue(cardNumEl, valToSet);
          filledFields.push('Card Number');
        }
      }

      // 2. EXPIRATION
      if (card && card.expMonth && card.expYear) {
        const twoDigitYear = card.expYear.length === 4 ? card.expYear.slice(2) : card.expYear;
        const fourDigitYear = card.expYear.length === 2 ? '20' + card.expYear : card.expYear;
        const paddedMonth = card.expMonth.padStart(2, '0');

        // Check if there is a single combined expiry field
        const expCombinedEl = findElement(HEURISTICS.cardExpiryCombined, targetDoc, visitedElements);
        if (expCombinedEl) {
          visitedElements.add(expCombinedEl);
          // Determine format (MM / YY vs MM / YYYY vs MMYY)
          const placeholder = (expCombinedEl.getAttribute('placeholder') || '').toLowerCase();
          let formattedExp = `${paddedMonth}/${twoDigitYear}`;
          if (placeholder.includes('yyyy') || placeholder.includes('20')) {
            formattedExp = `${paddedMonth}/${fourDigitYear}`;
          } else if (placeholder.includes(' / ')) {
            formattedExp = `${paddedMonth} / ${twoDigitYear}`;
          }
          setNativeValue(expCombinedEl, formattedExp);
          filledFields.push('Expiry Date');
        } else {
          // Look for split Month & Year fields
          const monthEl = findElement(HEURISTICS.cardExpMonth, targetDoc, visitedElements);
          if (monthEl) {
            visitedElements.add(monthEl);
            setNativeValue(monthEl, paddedMonth);
            filledFields.push('Expiry Month');
          }

          const yearEl = findElement(HEURISTICS.cardExpYear, targetDoc, visitedElements);
          if (yearEl) {
            visitedElements.add(yearEl);
            // Check if select options use 4 digits or 2 digits
            let yearVal = twoDigitYear;
            if (yearEl.tagName === 'SELECT') {
              for (const opt of yearEl.options) {
                if (opt.value.includes(fourDigitYear) || opt.text.includes(fourDigitYear)) {
                  yearVal = fourDigitYear;
                  break;
                }
              }
            } else {
              const maxLen = yearEl.getAttribute('maxlength');
              if (maxLen && parseInt(maxLen, 10) === 4) {
                yearVal = fourDigitYear;
              }
            }
            setNativeValue(yearEl, yearVal);
            filledFields.push('Expiry Year');
          }
        }
      }

      // 3. CVC / CVV
      if (card && card.cvc) {
        const cvcEl = findElement(HEURISTICS.cardCvc, targetDoc, visitedElements);
        if (cvcEl) {
          visitedElements.add(cvcEl);
          setNativeValue(cvcEl, card.cvc);
          filledFields.push('CVC/CVV');
        }
      }

      // 4. CARDHOLDER NAME
      if (card && card.cardholder) {
        const nameEl = findElement(HEURISTICS.cardholderName, targetDoc, visitedElements);
        if (nameEl) {
          visitedElements.add(nameEl);
          setNativeValue(nameEl, card.cardholder);
          filledFields.push('Cardholder Name');
        }
      }

      // 5. POSTAL CODE (Prefer user billing postal when billing is enabled, else card preset zip)
      const zipValue =
        (includeBilling && billing && billing.postalCode)
          ? billing.postalCode
          : (card && card.zip) || (billing && billing.postalCode);
      if (zipValue) {
        const zipEl = findElement(HEURISTICS.postalCode, targetDoc, visitedElements);
        if (zipEl) {
          visitedElements.add(zipEl);
          setNativeValue(zipEl, zipValue);
          filledFields.push('Postal/ZIP');
        }
      }

      // 6. BILLING DETAILS (OR PAYPAL NEGATIVE TESTING FIRST-NAME TRIGGERS)
      if (card && card.overrideFirstName && !includeBilling) {
        const fnameTriggerEl = findElement(HEURISTICS.firstName, targetDoc, visitedElements);
        if (fnameTriggerEl) {
          visitedElements.add(fnameTriggerEl);
          setNativeValue(fnameTriggerEl, card.overrideFirstName);
          filledFields.push('First Name (PayPal Trigger)');
        }
      }

      if (includeBilling && billing) {
        // Full Name (if not already used as cardholder)
        const fullNameEl = findElement(HEURISTICS.fullName, targetDoc, visitedElements);
        if (fullNameEl) {
          visitedElements.add(fullNameEl);
          const nameVal = (card && card.overrideFirstName)
            ? card.overrideFirstName
            : (billing.fullName || `${billing.firstName} ${billing.lastName}`.trim());
          setNativeValue(fullNameEl, nameVal);
          filledFields.push('Billing Name');
        }

        // First Name
        const fnameEl = findElement(HEURISTICS.firstName, targetDoc, visitedElements);
        if (fnameEl) {
          visitedElements.add(fnameEl);
          const firstVal = (card && card.overrideFirstName)
            ? card.overrideFirstName
            : (billing.firstName || billing.fullName?.split(' ')[0] || '');
          setNativeValue(fnameEl, firstVal);
          filledFields.push('First Name');
        }

        // Last Name
        const lnameEl = findElement(HEURISTICS.lastName, targetDoc, visitedElements);
        if (lnameEl) {
          visitedElements.add(lnameEl);
          setNativeValue(lnameEl, billing.lastName || billing.fullName?.split(' ').slice(1).join(' ') || '');
          filledFields.push('Last Name');
        }

        // Email
        const emailEl = findElement(HEURISTICS.email, targetDoc, visitedElements);
        if (emailEl) {
          visitedElements.add(emailEl);
          setNativeValue(emailEl, billing.email);
          filledFields.push('Email');
        }

        // Phone
        const phoneEl = findElement(HEURISTICS.phone, targetDoc, visitedElements);
        if (phoneEl) {
          visitedElements.add(phoneEl);
          setNativeValue(phoneEl, billing.phone);
          filledFields.push('Phone');
        }

        // Address 1
        const addr1El = findElement(HEURISTICS.address1, targetDoc, visitedElements);
        if (addr1El) {
          visitedElements.add(addr1El);
          setNativeValue(addr1El, billing.address1);
          filledFields.push('Address Line 1');
        }

        // Address 2
        if (billing.address2) {
          const addr2El = findElement(HEURISTICS.address2, targetDoc, visitedElements);
          if (addr2El) {
            visitedElements.add(addr2El);
            setNativeValue(addr2El, billing.address2);
            filledFields.push('Address Line 2');
          }
        }

        // City
        const cityEl = findElement(HEURISTICS.city, targetDoc, visitedElements);
        if (cityEl) {
          visitedElements.add(cityEl);
          setNativeValue(cityEl, billing.city);
          filledFields.push('City');
        }

        // State
        const stateEl = findElement(HEURISTICS.state, targetDoc, visitedElements);
        if (stateEl) {
          visitedElements.add(stateEl);
          setNativeValue(stateEl, billing.state);
          filledFields.push('State');
        }

        // Country
        const countryEl = findElement(HEURISTICS.country, targetDoc, visitedElements);
        if (countryEl) {
          visitedElements.add(countryEl);
          setNativeValue(countryEl, billing.countryName || billing.country || 'US');
          filledFields.push('Country');
        }
      }
    }

    // Process main window document
    processDocument(document);

    // Recursively check accessible child iframes (same-origin / sandbox where permitted)
    try {
      const iframes = document.querySelectorAll('iframe');
      for (const iframe of iframes) {
        try {
          if (iframe.contentDocument) {
            processDocument(iframe.contentDocument);
          }
        } catch (frameErr) {
          // Cross-origin iframes cannot be read from parent,
          // but content.js running inside the frame via all_frames: true handles them directly!
        }
      }
    } catch (e) {
      console.warn('[PG Quick-Fill] Frame scanning error:', e);
    }

    return {
      success: filledFields.length > 0,
      filledCount: filledFields.length,
      filledFields: filledFields
    };
  }

  // Listen for messages from popup or background service worker
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'FILL_FORM') {
      try {
        const result = fillCheckoutForm(message.payload || {});
        sendResponse(result);
      } catch (err) {
        console.error('[PG Quick-Fill] Error filling form:', err);
        sendResponse({ success: false, error: err.message, filledCount: 0, filledFields: [] });
      }
      return true; // Keep message channel open for async response
    }

    if (message.action === 'PING') {
      sendResponse({ status: 'OK', location: window.location.href });
      return true;
    }
  });
})();
