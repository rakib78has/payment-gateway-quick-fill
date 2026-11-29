/**
 * Payment Gateway Quick-Fill - Test Presets & Default Data
 * Contains verified developer test card numbers for Stripe, Razorpay, Xendit, PayPal, and generic networks.
 */

const DEFAULT_PRESETS = {
  stripe: {
    name: 'Stripe',
    badge: 'Stripe Test',
    color: '#635BFF',
    cards: [
      {
        id: 'stripe-success',
        name: 'Success Card',
        number: '4242 4242 4242 4242',
        expMonth: '12',
        expYear: '34',
        cvc: '123',
        zip: '90210',
        scenario: 'success',
        badge: 'Success',
        description: 'Standard successful charge (US Visa)',
        cardholder: 'Alex Developer'
      },
      {
        id: 'stripe-insufficient-funds',
        name: 'Insufficient Funds',
        number: '4000 0000 0000 9995',
        expMonth: '12',
        expYear: '34',
        cvc: '123',
        zip: '90210',
        scenario: 'insufficient_funds',
        badge: 'Decline: Funds',
        description: 'Fails with card_error (insufficient_funds)',
        cardholder: 'Alex Developer'
      },
      {
        id: 'stripe-3ds',
        name: '3D Secure (Auth Required)',
        number: '4000 0000 0000 3155',
        expMonth: '12',
        expYear: '34',
        cvc: '123',
        zip: '90210',
        scenario: '3ds',
        badge: '3DS Challenge',
        description: 'Triggers interactive 3DS2 challenge flow',
        cardholder: 'Alex Developer'
      },
      {
        id: 'stripe-declined',
        name: 'Declined Card',
        number: '4000 0000 0000 0002',
        expMonth: '12',
        expYear: '34',
        cvc: '123',
        zip: '90210',
        scenario: 'declined',
        badge: 'Generic Decline',
        description: 'Fails with generic_decline',
        cardholder: 'Alex Developer'
      },
      {
        id: 'stripe-expired',
        name: 'Expired Card Error',
        number: '4000 0000 0000 0069',
        expMonth: '12',
        expYear: '34',
        cvc: '123',
        zip: '90210',
        scenario: 'declined',
        badge: 'Expired Card',
        description: 'Fails with expired_card validation code',
        cardholder: 'Alex Developer'
      },
      {
        id: 'stripe-incorrect-cvc',
        name: 'Incorrect CVC Error',
        number: '4000 0000 0000 0127',
        expMonth: '12',
        expYear: '34',
        cvc: '123',
        zip: '90210',
        scenario: 'declined',
        badge: 'Invalid CVC',
        description: 'Fails with incorrect_cvc error',
        cardholder: 'Alex Developer'
      }
    ]
  },
  razorpay: {
    name: 'Razorpay',
    badge: 'Razorpay Test',
    color: '#0C2340',
    cards: [
      {
        id: 'razorpay-success',
        name: 'Success Card (Visa)',
        number: '4111 1111 1111 1111',
        expMonth: '12',
        expYear: '30',
        cvc: '123',
        zip: '560001',
        scenario: 'success',
        badge: 'Success',
        description: 'Standard domestic Visa test card',
        cardholder: 'Alex Developer'
      },
      {
        id: 'razorpay-insufficient-funds',
        name: 'Insufficient Funds',
        number: '4012 0000 0000 0009',
        expMonth: '12',
        expYear: '30',
        cvc: '123',
        zip: '560001',
        scenario: 'insufficient_funds',
        badge: 'Decline: Funds',
        description: 'Simulates insufficient account balance',
        cardholder: 'Alex Developer'
      },
      {
        id: 'razorpay-3ds',
        name: '3D Secure (OTP Challenge)',
        number: '4386 2800 0000 0006',
        expMonth: '12',
        expYear: '30',
        cvc: '123',
        zip: '560001',
        scenario: '3ds',
        badge: 'OTP 123456',
        description: 'Prompts for bank OTP (Enter 123456)',
        cardholder: 'Alex Developer'
      },
      {
        id: 'razorpay-declined',
        name: 'Declined Card',
        number: '4012 0000 0000 0004',
        expMonth: '12',
        expYear: '30',
        cvc: '123',
        zip: '560001',
        scenario: 'declined',
        badge: 'Bank Declined',
        description: 'Rejected by simulated issuing bank',
        cardholder: 'Alex Developer'
      },
      {
        id: 'razorpay-rupay',
        name: 'RuPay Domestic Card',
        number: '5081 2600 0000 0007',
        expMonth: '12',
        expYear: '30',
        cvc: '123',
        zip: '560001',
        scenario: 'success',
        badge: 'RuPay Success',
        description: 'RuPay domestic card success test',
        cardholder: 'Alex Developer'
      }
    ]
  },
  xendit: {
    name: 'Xendit',
    badge: 'Xendit Test',
    color: '#1A56DB',
    cards: [
      {
        id: 'xendit-success',
        name: 'Success Card (No 3DS)',
        number: '4000 0000 0000 0000',
        expMonth: '12',
        expYear: '30',
        cvc: '123',
        zip: '12190',
        scenario: 'success',
        badge: 'Success',
        description: 'Instant success payment without 3DS prompt',
        cardholder: 'Alex Developer'
      },
      {
        id: 'xendit-insufficient-funds',
        name: 'Insufficient Funds',
        number: '4000 0000 0000 0005',
        expMonth: '12',
        expYear: '30',
        cvc: '123',
        zip: '12190',
        scenario: 'insufficient_funds',
        badge: 'Decline: Balance',
        description: 'Declined due to insufficient account balance',
        cardholder: 'Alex Developer'
      },
      {
        id: 'xendit-3ds',
        name: '3D Secure (Auth Required)',
        number: '4000 0000 0000 0002',
        expMonth: '12',
        expYear: '30',
        cvc: '123',
        zip: '12190',
        scenario: '3ds',
        badge: '3DS Required',
        description: 'Triggers Xendit 3D Secure modal / redirect',
        cardholder: 'Alex Developer'
      },
      {
        id: 'xendit-declined',
        name: 'Declined Card',
        number: '4000 0000 0000 0004',
        expMonth: '12',
        expYear: '30',
        cvc: '123',
        zip: '12190',
        scenario: 'declined',
        badge: 'Issuer Declined',
        description: 'Declined by issuer error code',
        cardholder: 'Alex Developer'
      }
    ]
  },
  paypal: {
    name: 'PayPal',
    badge: 'PayPal Sandbox',
    color: '#0070BA',
    cards: [
      {
        id: 'paypal-success',
        name: 'Success Card (Visa)',
        number: '4012 8888 8888 1881',
        expMonth: '12',
        expYear: '30',
        cvc: '123',
        zip: '94107',
        scenario: 'success',
        badge: 'Success',
        description: 'Standard PayPal Sandbox Visa test card (Card Fields / Guest)',
        cardholder: 'Alex Developer'
      },
      {
        id: 'paypal-insufficient-funds',
        name: 'Insufficient Funds (Trigger)',
        number: '4012 8888 8888 1881',
        expMonth: '12',
        expYear: '30',
        cvc: '123',
        zip: '94107',
        scenario: 'insufficient_funds',
        badge: 'Decline: Funds',
        description: 'Uses PayPal negative testing trigger CCREJECT-IF in cardholder/first name',
        cardholder: 'CCREJECT-IF',
        overrideFirstName: 'CCREJECT-IF'
      },
      {
        id: 'paypal-3ds-pass',
        name: '3D Secure (Frictionless Pass)',
        number: '4868 7191 9682 9038',
        expMonth: '12',
        expYear: '30',
        cvc: '123',
        zip: '94107',
        scenario: '3ds',
        badge: '3DS Pass (Y)',
        description: '3DS enrolled & authenticated (enrollment_status: Y, auth: Y)',
        cardholder: 'Alex Developer'
      },
      {
        id: 'paypal-3ds-fail',
        name: '3D Secure (Auth Failed)',
        number: '4868 7191 5813 0060',
        expMonth: '12',
        expYear: '30',
        cvc: '123',
        zip: '94107',
        scenario: '3ds',
        badge: '3DS Fail (N)',
        description: 'Simulates failed 3DS authentication (authentication_status: N)',
        cardholder: 'Alex Developer'
      },
      {
        id: 'paypal-declined',
        name: 'Declined Card (Issuer Refused)',
        number: '4012 8888 8888 1881',
        expMonth: '12',
        expYear: '30',
        cvc: '123',
        zip: '94107',
        scenario: 'declined',
        badge: 'Refused',
        description: 'Uses PayPal trigger CCREJECT-REFUSED in cardholder/first name',
        cardholder: 'CCREJECT-REFUSED',
        overrideFirstName: 'CCREJECT-REFUSED'
      },
      {
        id: 'paypal-expired',
        name: 'Expired Card Error (Trigger)',
        number: '4012 8888 8888 1881',
        expMonth: '12',
        expYear: '30',
        cvc: '123',
        zip: '94107',
        scenario: 'declined',
        badge: 'Expired Trigger',
        description: 'Uses PayPal trigger CCREJECT-EC in cardholder/first name',
        cardholder: 'CCREJECT-EC',
        overrideFirstName: 'CCREJECT-EC'
      },
      {
        id: 'paypal-wallet-login',
        type: 'wallet_login',
        name: 'PayPal Sandbox Buyer (Wallet Login)',
        scenario: 'wallet',
        badge: 'Wallet Login',
        description: 'Fills PayPal Sandbox Buyer email & password on sandbox.paypal.com login'
      }
    ]
  },
  generic: {
    name: 'Generic / Custom',
    badge: 'Generic & Custom',
    color: '#059669',
    cards: [
      {
        id: 'generic-visa-success',
        name: 'Visa Test (Success)',
        number: '4111 1111 1111 1111',
        expMonth: '12',
        expYear: '30',
        cvc: '123',
        zip: '90210',
        scenario: 'success',
        badge: 'Visa Test',
        description: 'Standard generic Visa test card',
        cardholder: 'Alex Developer'
      },
      {
        id: 'generic-mc-success',
        name: 'Mastercard Test (Success)',
        number: '5555 5555 5555 4444',
        expMonth: '10',
        expYear: '30',
        cvc: '123',
        zip: '90210',
        scenario: 'success',
        badge: 'Mastercard',
        description: 'Standard Mastercard sandbox test number',
        cardholder: 'Alex Developer'
      },
      {
        id: 'generic-amex-success',
        name: 'Amex Test (Success)',
        number: '3782 822463 10005',
        expMonth: '11',
        expYear: '30',
        cvc: '1234',
        zip: '10001',
        scenario: 'success',
        badge: 'Amex 4-Digit CVC',
        description: 'American Express 15-digit number with 4-digit CVC',
        cardholder: 'Alex Developer'
      },
      {
        id: 'generic-declined',
        name: 'Generic Declined Test',
        number: '4000 0000 0000 0002',
        expMonth: '12',
        expYear: '30',
        cvc: '123',
        zip: '90210',
        scenario: 'declined',
        badge: 'Declined',
        description: 'Universal declined test card number',
        cardholder: 'Alex Developer'
      }
    ]
  }
};

const DEFAULT_BILLING = {
  fullName: 'Alex Developer',
  firstName: 'Alex',
  lastName: 'Developer',
  email: 'alex.qa@example.com',
  phone: '+1 555 019 2834',
  address1: '123 Dev Boulevard, Suite 400',
  address2: 'Apt 4B',
  city: 'San Francisco',
  state: 'CA',
  postalCode: '94107',
  country: 'US',
  countryName: 'United States'
};

const DEFAULT_PAYPAL_SANDBOX = {
  email: 'sb-buyer@personal.example.com',
  password: 'SandboxPassword123!'
};

// Export for environments that use window / self / module
if (typeof self !== 'undefined') {
  self.DEFAULT_PRESETS = DEFAULT_PRESETS;
  self.DEFAULT_BILLING = DEFAULT_BILLING;
  self.DEFAULT_PAYPAL_SANDBOX = DEFAULT_PAYPAL_SANDBOX;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { DEFAULT_PRESETS, DEFAULT_BILLING, DEFAULT_PAYPAL_SANDBOX };
}
