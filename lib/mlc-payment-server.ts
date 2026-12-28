import 'server-only';

import {
  getStoreDatabase,
  hashTrackingSecret,
  secureCompare,
  getSiteUrl,
} from '@/lib/store-server';

import { calculateStoreShipping } from '@/lib/store-shipping-rates';

export const MLC_REFERENCE = /^ELI7-MLC-[A-F0-9]{32}$/;

const SIGNATURE_PRODUCT_ID =
  'f3458518-69cf-406e-8439-46b3e4fd005f';

const USD_ENABLED =
  process.env.NEXT_PUBLIC_MLC_USD_ENABLED === 'true';

const COLORS = [
  '#008066',
  '#F4F1EA',
  '#000000',
  '#FFFFFF',
  '#293241',
  '#C62828',
];

const STYLES = [
  'classic',
  'signature',
  'minimalist',
  'streetwear',
  'emblem',
  'editorial',
  'conversation',
  'timeless',
];

const SIZES = [
  'S', 'M', 'L', 'XL', 'XXL', 'XXXL',
];

const COUNTRY_CODES = (
  'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF ' +
  'BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG ' +
  'CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC ' +
  'EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL ' +
  'GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN ' +
  'IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA ' +
  'LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN ' +
  'MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP ' +
  'NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO ' +
  'RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV ' +
  'SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG ' +
  'UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW'
).split(' ');

const countryNames = new Intl.DisplayNames(
  ['en'],
  { type: 'region' }
);

export class MLCInputError extends Error {}

function clean(value: unknown) {
  return typeof value === 'string'
    ? value.trim()
    : '';
}

function field(
  value: unknown,
  label: string,
  maximum: number,
  required = true
) {
  const result = clean(value);

  if (
    (required && !result) ||
    result.length > maximum
  ) {
    throw new MLCInputError(`Invalid ${label}.`);
  }

  return result;
}

function singleLine(
  value: unknown,
  label: string,
  maximum: number
) {
  return field(value, label, maximum)
    .replace(/[\r\n]+/g, ' ');
}

function moneyToMinor(value: unknown) {
  const amount =
    typeof value === 'string'
      ? value.trim()
      : '';

  if (!/^\d{1,8}(\.\d{1,2})?$/.test(amount)) {
    throw new MLCInputError('Enter a valid contribution.');
  }

  const [whole, fraction = ''] = amount.split('.');

  const result =
    Number(whole) * 100 +
    Number(fraction.padEnd(2, '0'));

  if (!Number.isSafeInteger(result)) {
    throw new MLCInputError('Invalid amount.');
  }

  return result;
}

function paystackKey() {
  const key = process.env.PAYSTACK_SECRET_KEY;

  if (!key) {
    throw new Error('Paystack configuration is missing.');
  }

  return key;
}

function paymentMode() {
  return paystackKey().startsWith('sk_test_')
    ? 'test'
    : 'live';
}

function countryCode(value: string) {
  const normalized = value.trim().toLowerCase();

  const aliases: Record<string, string> = {
    uk: 'GB',
    usa: 'US',
    'united states of america': 'US',
    'great britain': 'GB',
    'south korea': 'KR',
    'ivory coast': 'CI',
    'czech republic': 'CZ',
  };

  if (aliases[normalized]) {
    return aliases[normalized];
  }

  const direct = normalized.toUpperCase();

  if (COUNTRY_CODES.includes(direct)) {
    return direct;
  }

  return COUNTRY_CODES.find(
    (code) =>
      countryNames.of(code)?.toLowerCase() === normalized
  ) || null;
}

function validEmail(value: unknown) {
  const email = clean(value).toLowerCase();

  if (
    email.length > 200 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    throw new MLCInputError('Enter a valid email address.');
  }

  return email;
}

function validateDesign(body: any) {
  const design = body.design;

  if (!design || body.accepted !== true) {
    throw new MLCInputError(
      'Please accept the campaign participation guidelines.'
    );
  }

  const message = field(
    design.message, 'message', 100
  );

  const invitation = field(
    design.invitation, 'invitation', 60, false
  );

  const artworkColor =
    clean(design.artworkColor).toUpperCase();

  const shirtColor =
    clean(body.shirtColor).toUpperCase();

  const designStyle = clean(design.designStyle);

  const includeBackground = design.includeBackground;

  if (
    !COLORS.includes(artworkColor) ||
    !COLORS.includes(shirtColor) ||
    !STYLES.includes(designStyle) ||
    typeof includeBackground !== 'boolean'
  ) {
    throw new MLCInputError('Invalid artwork selection.');
  }

  if (
    (!includeBackground || body.kind === 'shirt') &&
    artworkColor === shirtColor
  ) {
    throw new MLCInputError(
      'Choose contrasting artwork and shirt colours.'
    );
  }

  if (
    includeBackground &&
    ['#FFFFFF', '#F4F1EA'].includes(artworkColor)
  ) {
    throw new MLCInputError(
      'Choose darker artwork for the patterned background.'
    );
  }

  return {
    message,
    invitation,
    artworkColor,
    designStyle,
    includeBackground,
    templateVersion: designStyle === 'classic' ? 1 : 2,
  };
}

// Automatically use the original Signature T-shirt price.

async function getSignaturePrice() {
  const { data, error } = await getStoreDatabase()
    .from('store_products')
    .select('price, category')
    .eq('id', SIGNATURE_PRODUCT_ID)
    .maybeSingle();

  if (error) throw error;

  if (
    !data ||
    data.category !== 't-shirts' ||
    !Number.isFinite(Number(data.price)) ||
    Number(data.price) <= 0
  ) {
    throw new Error('Signature T-shirt pricing unavailable.');
  }

  return Math.round(Number(data.price) * 100);
}

// Calculate the final amount entirely on the server.

export async function quoteMLCPayment(body: any) {
  const design = validateDesign(body);

  if (body.kind === 'digital') {
    const currency = body.currency;

    if (
      currency !== 'NGN' &&
      !(currency === 'USD' && USD_ENABLED)
    ) {
      throw new MLCInputError(
        'Selected payment currency is unavailable.'
      );
    }

    const minimum = currency === 'USD'
      ? 100
      : 150000;

    const amount = moneyToMinor(body.amount);

    if (amount < minimum) {
      throw new MLCInputError(
        'Please enter at least the minimum contribution.'
      );
    }

    const maximum = currency === 'USD'
      ? 1000000
      : 1000000000;

    if (amount > maximum) {
      throw new MLCInputError('Contribution is too large.');
    }

    return {
      kind: 'digital' as const,
      currency,
      email: validEmail(body.email),
      unit_minor: 0,
      base_minor: minimum,
      shipping_minor: 0,
      extra_minor: amount - minimum,
      amount_minor: amount,
      design,
      shirt_order: null,
    };
  }

  if (body.kind !== 'shirt') {
    throw new MLCInputError('Invalid purchase type.');
  }

  const order = body.order;

  if (!order || typeof order !== 'object') {
    throw new MLCInputError('Order information is missing.');
  }

  const quantity = order.quantity;

  if (
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > 100
  ) {
    throw new MLCInputError('Invalid quantity.');
  }

  const shirt_size =
    clean(order.shirt_size).toUpperCase();

  if (!SIZES.includes(shirt_size)) {
    throw new MLCInputError('Invalid shirt size.');
  }

  const email = validEmail(order.email);

  const phone = field(order.phone, 'phone number', 30);

  if (
    !/^[+\d\s().-]{7,30}$/.test(phone) ||
    phone.replace(/\D/g, '').length < 7
  ) {
    throw new MLCInputError('Invalid phone number.');
  }

  const city = singleLine(order.city, 'city', 200);
  const state = singleLine(order.state, 'state', 200);

  const code = countryCode(
    singleLine(order.country, 'country', 200)
  );

  if (!code) {
    throw new MLCInputError(
      'Please enter a recognised country.'
    );
  }

  const country = countryNames.of(code) || code;

  const delivery_address = field(
    order.delivery_address,
    'delivery address',
    500
  );

  // Same address format and shipping calculator
  // already used by the ELI7 Support Store.

  const formattedAddress = [
    'Street: ' +
      delivery_address.replace(/[\r\n]+/g, ' '),
    'City / locality: ' + city,
    'State / region: ' + state,
    'Country: ' + country + ' (' + code + ')',
  ].join('\n');

  const rate = calculateStoreShipping(
    formattedAddress,
    [{ category: 't-shirts', quantity }]
  );

  if (!rate) {
    throw new MLCInputError(
      'Automatic delivery pricing is unavailable for this destination or quantity. Please contact ELI7 before paying.'
    );
  }

  const unit = await getSignaturePrice();
  const base = unit * quantity;
  const extra = moneyToMinor(body.amount || '0');

  if (extra > 1000000000) {
    throw new MLCInputError('Contribution is too large.');
  }

  return {
    kind: 'shirt' as const,
    currency: 'NGN',
    email,
    unit_minor: unit,
    base_minor: base,
    shipping_minor: rate.shippingMinor,
    extra_minor: extra,
    amount_minor:
      base + rate.shippingMinor + extra,
    design,
    shirt_order: {
      customer_name: field(
        order.customer_name, 'full name', 200
      ),
      phone,
      delivery_address,
      city,
      state,
      country,
      shirt_size,
      shirt_color: clean(body.shirtColor).toUpperCase(),
      quantity,
      shipping_review_required:
        rate.requiresAddressReview,

      shipping_service:
        rate.service,

      customer_notes: field(
        order.customer_notes,
        'additional instructions',
        500,
        false
      ),
    },
  };
}

export function publicQuote(
  quote: Awaited<ReturnType<typeof quoteMLCPayment>>
) {
  return {
    kind: quote.kind,
    currency: quote.currency,
    unit_minor: quote.unit_minor,
    base_minor: quote.base_minor,
    shipping_minor: quote.shipping_minor,
    extra_minor: quote.extra_minor,
    amount_minor: quote.amount_minor,

    requires_address_review:
      quote.shirt_order?.shipping_review_required === true,
  };
}

export function checkoutCredentials(body: any) {
  const reference = clean(body.reference);
  const secret = clean(body.secret);

  if (
    !MLC_REFERENCE.test(reference) ||
    !/^[a-f0-9]{64}$/.test(secret)
  ) {
    throw new MLCInputError(
      'Invalid purchase recovery details.'
    );
  }

  return { reference, secret };
}

async function getPayment(reference: string) {
  const { data, error } = await getStoreDatabase()
    .from('mlc_checkout_payments')
    .select('*')
    .eq('reference', reference)
    .maybeSingle();

  if (error) throw error;

  return data;
}

function authorizedPayment(payment: any, secret: string) {
  return secureCompare(
    payment.access_hash,
    hashTrackingSecret(secret)
  );
}

function safeCheckoutUrl(value: unknown) {
  try {
    if (typeof value !== 'string') return null;

    const url = new URL(value);

    return url.protocol === 'https:' &&
      url.hostname === 'checkout.paystack.com' &&
      !url.username &&
      !url.password
      ? url.toString()
      : null;

  } catch {
    return null;
  }
}

function callbackUrl(origin: string) {
  const url = new URL(origin);

  const allowed = new Set([
    new URL(getSiteUrl()).origin,
    'https://eli7foundation.org',
    'https://www.eli7foundation.org',
  ]);

  const local =
    process.env.NODE_ENV !== 'production' &&
    ['localhost', '127.0.0.1'].includes(url.hostname);

  if (!local && !allowed.has(url.origin)) {
    throw new Error('Unrecognised checkout origin.');
  }

  const callback = new URL(
    '/make-love-contagious',
    url.origin
  );

  callback.searchParams.set('mlc_payment', '1');

  return callback.toString();
}

function paymentResult(payment: any) {
  return {
    reference: payment.reference,
    kind: payment.kind,
    status: payment.status,
    provider_status: payment.provider_status,
    amount_minor: payment.amount_minor,
    currency: payment.currency,
    order_reference: payment.order_reference,
    authorization_url: payment.status === 'paid'
      ? null
      : safeCheckoutUrl(payment.authorization_url),

    // The purchased design is returned only after payment.
    design:
      payment.status === 'paid' &&
      payment.kind === 'digital'
        ? payment.design
        : null,
  };
}

// Create a unique, recoverable Paystack purchase.

export async function startMLCPayment(
  body: any,
  origin: string
) {
  const { reference, secret } =
    checkoutCredentials(body);

  const callback = callbackUrl(origin);
  const db = getStoreDatabase();

  let payment = await getPayment(reference);

  if (payment) {
    if (!authorizedPayment(payment, secret)) {
      throw new MLCInputError('Invalid purchase access.');
    }

    if (payment.mode !== paymentMode()) {
      throw new MLCInputError('Payment environment changed.');
    }

    if (
      payment.status === 'paid' ||
      safeCheckoutUrl(payment.authorization_url)
    ) {
      return paymentResult(payment);
    }

  } else {
    const quote = await quoteMLCPayment(body);

    if (body.expected_total_minor !== quote.amount_minor) {
      throw new MLCInputError(
        'The price has changed. Review the updated total before paying.'
      );
    }

    const result = await db
      .from('mlc_checkout_payments')
      .insert({
        ...quote,
        reference,
        access_hash: hashTrackingSecret(secret),
        mode: paymentMode(),
      })
      .select('*')
      .single();

    if (result.error) {
      throw result.error;
    }

    payment = result.data;
  }

  const response = await fetch(
    'https://api.paystack.co/transaction/initialize',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${paystackKey()}`,
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(20000),

      body: JSON.stringify({
        email: payment.email,
        amount: payment.amount_minor,
        currency: payment.currency,
        reference: payment.reference,
        callback_url: callback,

        metadata: {
          source: 'make-love-contagious',
          purchase_type: payment.kind,
        },
      }),
    }
  );

  const result = await response.json();

  const authorizationUrl = safeCheckoutUrl(
    result.data?.authorization_url
  );

  if (
    !response.ok ||
    result.status !== true ||
    result.data?.reference !== reference ||
    !authorizationUrl
  ) {
    throw new Error(
      'Paystack checkout could not be initialised.'
    );
  }

  const { data, error } = await db
    .from('mlc_checkout_payments')
    .update({
      authorization_url: authorizationUrl,
      provider_status: 'initialized',
    })
    .eq('reference', reference)
    .select('*')
    .single();

  if (error) throw error;

  return paymentResult(data);
}

// Verify directly with Paystack.
// Never trust a callback URL as proof of payment.

export async function verifyMLCPayment(reference: string) {
  if (!MLC_REFERENCE.test(reference)) {
    throw new MLCInputError('Invalid payment reference.');
  }

  const payment = await getPayment(reference);

  if (!payment) {
    throw new MLCInputError('Purchase not found.');
  }

  if (payment.mode !== paymentMode()) {
    throw new MLCInputError('Payment environment changed.');
  }

  if (payment.status === 'paid') {
    return payment;
  }

  const response = await fetch(
    `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
    {
      headers: {
        Authorization: `Bearer ${paystackKey()}`,
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(20000),
    }
  );

  const result = await response.json();

  if (!response.ok || !result.status || !result.data) {
    return payment;
  }

  const transaction = result.data;

  if (
    transaction.reference !== reference ||
    transaction.currency !== payment.currency ||
    Number(transaction.amount) !== Number(payment.amount_minor) ||
    clean(transaction.customer?.email).toLowerCase() !==
      payment.email.toLowerCase() ||
    (transaction.domain &&
      transaction.domain !== payment.mode)
  ) {
    throw new Error('MLC payment details do not match.');
  }

  if (transaction.status !== 'success') {

    const { error } = await getStoreDatabase()
      .from('mlc_checkout_payments')
      .update({
        provider_status: String(transaction.status),
      })
      .eq('reference', reference)
      .eq('status', 'pending');

    if (error) throw error;

    return await getPayment(reference);
  }

  if (!transaction.id) {
    throw new Error('Paystack transaction ID is missing.');
  }

  const { error } = await getStoreDatabase().rpc(
    'mlc_complete_checkout',
    {
      p_reference: reference,
      p_transaction_id: String(transaction.id),
      p_paid_at: transaction.paid_at || null,
    }
  );

  if (error) throw error;

  return await getPayment(reference);
}

// Customer payment recovery.

export async function recoverMLCPayment(body: any) {
  const { reference, secret } =
    checkoutCredentials(body);

  const payment = await getPayment(reference);

  if (!payment) {
    return { reference, status: 'missing' };
  }

  if (!authorizedPayment(payment, secret)) {
    throw new MLCInputError('Invalid purchase access.');
  }

  const verified = await verifyMLCPayment(reference);

  return paymentResult(verified);
}