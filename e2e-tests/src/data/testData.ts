import path from 'path';

export interface GatewayScenarioCase {
  id: string;
  gateway: 'stripe' | 'razorpay' | 'xendit' | 'paypal' | 'generic';
  cardId: string;
  expectedCardNumber: string;
  expectedExpiry: string;
  expectedCvc: string;
  expectedCardholder: string;
  expectedBannerType: 'success' | 'warning' | 'error';
  expectedBannerText: string | RegExp;
}

export interface CustomGatewaySeed {
  name: string;
  color: string;
  badge: string;
  initialCard?: {
    name: string;
    number: string;
    expMonth: string;
    expYear: string;
    cvc: string;
  };
}

export interface CustomCardSeed {
  gateway: string;
  name: string;
  number: string;
  expMonth: string;
  expYear: string;
  cvc: string;
  cardholder: string;
  zip: string;
  description: string;
}

export interface BillingSeed {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export const GATEWAY_SCENARIOS: GatewayScenarioCase[] = [
  {
    id: 'stripe-success',
    gateway: 'stripe',
    cardId: 'stripe-success',
    expectedCardNumber: '4242 4242 4242 4242',
    expectedExpiry: '12/34',
    expectedCvc: '123',
    expectedCardholder: 'Alex Developer',
    expectedBannerType: 'success',
    expectedBannerText: /Payment Successful/i,
  },
  {
    id: 'stripe-insufficient-funds',
    gateway: 'stripe',
    cardId: 'stripe-insufficient-funds',
    expectedCardNumber: '4000 0000 0000 9995',
    expectedExpiry: '12/34',
    expectedCvc: '123',
    expectedCardholder: 'Alex Developer',
    expectedBannerType: 'error',
    expectedBannerText: /insufficient_funds/i,
  },
  {
    id: 'stripe-3ds',
    gateway: 'stripe',
    cardId: 'stripe-3ds',
    expectedCardNumber: '4000 0000 0000 3155',
    expectedExpiry: '12/34',
    expectedCvc: '123',
    expectedCardholder: 'Alex Developer',
    expectedBannerType: 'warning',
    expectedBannerText: /3D Secure Challenge Required/i,
  },
  {
    id: 'razorpay-3ds',
    gateway: 'razorpay',
    cardId: 'razorpay-3ds',
    expectedCardNumber: '4386 2800 0000 0006',
    expectedExpiry: '12/30',
    expectedCvc: '123',
    expectedCardholder: 'Alex Developer',
    expectedBannerType: 'warning',
    expectedBannerText: /OTP 123456/i,
  },
  {
    id: 'xendit-success',
    gateway: 'xendit',
    cardId: 'xendit-success',
    expectedCardNumber: '4000 0000 0000 0000',
    expectedExpiry: '12/30',
    expectedCvc: '123',
    expectedCardholder: 'Alex Developer',
    expectedBannerType: 'success',
    expectedBannerText: /Payment Successful/i,
  },
  {
    id: 'paypal-success',
    gateway: 'paypal',
    cardId: 'paypal-success',
    expectedCardNumber: '4012 8888 8888 1881',
    expectedExpiry: '12/30',
    expectedCvc: '123',
    expectedCardholder: 'Alex Developer',
    expectedBannerType: 'success',
    expectedBannerText: /Payment Successful/i,
  },
  {
    id: 'paypal-ccreject-if',
    gateway: 'paypal',
    cardId: 'paypal-insufficient-funds',
    expectedCardNumber: '4012 8888 8888 1881',
    expectedExpiry: '12/30',
    expectedCvc: '123',
    expectedCardholder: 'CCREJECT-IF',
    expectedBannerType: 'error',
    expectedBannerText: /CCREJECT-IF.*5120/i,
  },
  {
    id: 'paypal-3ds-fail',
    gateway: 'paypal',
    cardId: 'paypal-3ds-fail',
    expectedCardNumber: '4868 7191 5813 0060',
    expectedExpiry: '12/30',
    expectedCvc: '123',
    expectedCardholder: 'Alex Developer',
    expectedBannerType: 'error',
    expectedBannerText: /PayPal 3DS Failed/i,
  },
];

export const DEFAULT_BILLING_DATA: BillingSeed = {
  firstName: 'Alex',
  lastName: 'Developer',
  email: 'alex.qa@example.com',
  phone: '+1 555 019 2834',
  address1: '123 Dev Boulevard, Suite 400',
  address2: 'Apt 4B',
  city: 'San Francisco',
  state: 'CA',
  postalCode: '94107',
  country: 'United States',
};

export const CUSTOM_BILLING_DATA: BillingSeed = {
  firstName: 'Rakib',
  lastName: 'Hasan',
  email: 'rakib.qa@example.com',
  phone: '+880 1711 000000',
  address1: 'House 42, Road 11, Banani',
  address2: 'Floor 3',
  city: 'Dhaka',
  state: 'DH',
  postalCode: '1213',
  country: 'United States',
};

export const PAYPAL_SANDBOX_CREDENTIALS = {
  email: 'sb-rakib-qa@personal.example.com',
  password: 'TestPayPalPassword!99',
};

export const CUSTOM_GATEWAY_SSLCOMMERZ: CustomGatewaySeed = {
  name: 'SSLCommerz',
  color: '#2563EB',
  badge: 'SSLCommerz Sandbox',
};

export const CUSTOM_GATEWAY_ADYEN: CustomGatewaySeed = {
  name: 'Adyen',
  color: '#0ABF53',
  badge: 'Adyen Test',
  initialCard: {
    name: 'Adyen Visa Success',
    number: '4111 1111 1111 1111',
    expMonth: '03',
    expYear: '30',
    cvc: '737',
  },
};

export const CUSTOM_CARD_FOR_GATEWAY: CustomCardSeed = {
  gateway: 'stripe',
  name: 'QA Custom Visa',
  number: '4111 2222 3333 4444',
  expMonth: '08',
  expYear: '31',
  cvc: '999',
  cardholder: 'QA Engineer',
  zip: '10001',
  description: 'Custom test card added via Playwright E2E',
};

export const ROOT_DIR = path.resolve(__dirname, '../../../');
