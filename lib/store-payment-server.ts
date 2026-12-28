import 'server-only';

import { randomBytes } from 'node:crypto';

import {
  getStoreDatabase,
  hashTrackingSecret,
  secureCompare,
  getSiteUrl,
} from '@/lib/store-server';

export const STORE_PAYMENT_REFERENCE =
  /^ELI7-STORE-PAY-[A-F0-9]{32}$/;

export const BOOKING_REFERENCE =
  /^ELI7-(?:CART-)?[A-F0-9]{16}$/;

export type Booking = {
  kind: 'cart' | 'single';
  id: string;
};

// --------------------------------------------------
// VALIDATION
// --------------------------------------------------

export function clean(value: unknown) {
  return typeof value === 'string'
    ? value.trim()
    : '';
}

export function validPaymentEmail(value: string) {
  return (
    value.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  );
}

export function moneyToMinor(value: unknown): number {
  const text = clean(value);

  if (!/^\d{1,10}(?:\.\d{1,2})?$/.test(text)) {
    throw new Error('Invalid shipping amount.');
  }

  const [whole, fraction = ''] = text.split('.');

  const amount =
    Number(whole) * 100 +
    Number(fraction.padEnd(2, '0'));

  if (
    !Number.isSafeInteger(amount) ||
    amount > 1_000_000_000_000
  ) {
    throw new Error('Invalid shipping amount.');
  }

  return amount;
}

// --------------------------------------------------
// AUTHENTICATE CUSTOMER BOOKING
// --------------------------------------------------

export async function authenticateStoreBooking(
  body: unknown
): Promise<Booking | null> {
  if (!body || typeof body !== 'object') {
    return null;
  }

  const credentials =
    body as Record<string, unknown>;

  const reference = clean(
    credentials.tracking_reference
  ).toUpperCase();

  const secret = clean(
    credentials.tracking_secret
  ).toLowerCase();

  if (
    !BOOKING_REFERENCE.test(reference) ||
    !/^[a-f0-9]{32}$/.test(secret)
  ) {
    return null;
  }

  const db = getStoreDatabase();

  const hash = hashTrackingSecret(secret);

  // GROUPED CART ORDER

  if (reference.startsWith('ELI7-CART-')) {
    const { data, error } = await db
      .from('store_cart_orders')
      .select('id, tracking_secret_hash')
      .eq('tracking_reference', reference)
      .maybeSingle();

    if (error) throw error;

    if (
      !data ||
      !secureCompare(data.tracking_secret_hash, hash)
    ) {
      return null;
    }

    return {
      kind: 'cart',
      id: data.id,
    };
  }

  // SINGLE PRODUCT ORDER

  const { data, error } = await db
    .from('store_order_tracking')
    .select('order_id, tracking_secret_hash')
    .eq('tracking_reference', reference)
    .maybeSingle();

  if (error) throw error;

  if (
    !data ||
    !secureCompare(data.tracking_secret_hash, hash)
  ) {
    return null;
  }

  const order = await db
    .from('store_orders')
    .select('id, cart_order_id')
    .eq('id', data.order_id)
    .maybeSingle();

  if (order.error) throw order.error;

  // Cart items cannot be charged separately.

  if (!order.data || order.data.cart_order_id) {
    return null;
  }

  return {
    kind: 'single',
    id: order.data.id,
  };
}

// --------------------------------------------------
// SHIPPING QUOTATION
// --------------------------------------------------

export async function getBookingQuote(
  booking: Booking
) {
  const db = getStoreDatabase();

  const column =
    booking.kind === 'cart'
      ? 'cart_order_id'
      : 'order_id';

  const result = await db
    .from('store_shipping_quotes')
    .select(`
      id,
      version,
      subtotal_minor,
      shipping_minor,
      total_minor,
      currency,
      dispatch_label,
      courier,
      delivery_estimate,
      duties,
      customer_note,
      expires_at,
      status,
      paid_reference,
      paid_at,
      updated_at
    `)
    .eq(column, booking.id)
    .maybeSingle();

  if (result.error) throw result.error;

  return result.data;
}

// --------------------------------------------------
// PAYMENT ATTEMPT
// --------------------------------------------------

export async function getLatestAttempt(
  quoteId: string
) {
  const result = await getStoreDatabase()
    .from('store_payment_attempts')
    .select(`
      reference,
      status,
      authorization_url,
      provider_status,
      created_at
    `)
    .eq('quote_id', quoteId)
    .order('created_at', {
      ascending: false,
    })
    .limit(1)
    .maybeSingle();

  if (result.error) throw result.error;

  return result.data;
}

// --------------------------------------------------
// PAYMENT REFERENCE
// --------------------------------------------------

export function newStorePaymentReference() {
  return (
    'ELI7-STORE-PAY-' +
    randomBytes(16).toString('hex').toUpperCase()
  );
}

// --------------------------------------------------
// PAYSTACK SECRET
// --------------------------------------------------

function paystackKey() {
  const key = process.env.PAYSTACK_SECRET_KEY;

  if (!key) {
    throw new Error(
      'Paystack server configuration is missing.'
    );
  }

  return key;
}

// --------------------------------------------------
// VALIDATE PAYSTACK CHECKOUT URL
// --------------------------------------------------

export function safeCheckoutUrl(
  value: unknown
): string | null {
  if (typeof value !== 'string') {
    return null;
  }

  try {
    const url = new URL(value);

    return (
      url.protocol === 'https:' &&
      url.hostname === 'checkout.paystack.com' &&
      !url.username &&
      !url.password
    )
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

// --------------------------------------------------
// INITIALIZE PAYSTACK PAYMENT
// --------------------------------------------------

export async function initializeStorePaystack(
  reference: string,
  amount: number,
  email: string
) {
  const response = await fetch(
    'https://api.paystack.co/transaction/initialize',
    {
      method: 'POST',

      headers: {
        Authorization: 'Bearer ' + paystackKey(),
        'Content-Type': 'application/json',
      },

      cache: 'no-store',

      signal: AbortSignal.timeout(20000),

      body: JSON.stringify({
        reference,

        amount: String(amount),

        email,

        currency: 'NGN',

        callback_url:
          getSiteUrl() +
          '/api/store/payment/callback',

        metadata: {
          purpose: 'eli7_store_merchandise',
        },
      }),
    }
  );

  const result = await response.json();

  const url = safeCheckoutUrl(
    result?.data?.authorization_url
  );

  if (
    !response.ok ||
    result?.status !== true ||
    result?.data?.reference !== reference ||
    !url
  ) {
    throw new Error(
      'Payment initialization could not be confirmed.'
    );
  }

  const saved = await getStoreDatabase()
    .from('store_payment_attempts')
    .update({
      status: 'pending',

      authorization_url: url,

      updated_at: new Date().toISOString(),
    })
    .eq('reference', reference)
    .eq('status', 'initializing');

  if (saved.error) throw saved.error;

  return url;
}

// --------------------------------------------------
// VERIFY MERCHANDISE PAYMENT
// --------------------------------------------------

export async function verifyAndMarkStorePayment(
  reference: string
) {
  if (!STORE_PAYMENT_REFERENCE.test(reference)) {
    throw new Error(
      'Invalid store payment reference.'
    );
  }

  const db = getStoreDatabase();

  const known = await db
    .from('store_payment_attempts')
    .select('reference')
    .eq('reference', reference)
    .maybeSingle();

  if (known.error || !known.data) {
    throw new Error(
      'Unknown store payment reference.'
    );
  }

  const response = await fetch(
    'https://api.paystack.co/transaction/verify/' +
      encodeURIComponent(reference),

    {
      headers: {
        Authorization: 'Bearer ' + paystackKey(),
      },

      cache: 'no-store',

      signal: AbortSignal.timeout(20000),
    }
  );

  const result = await response.json();

  const data = result?.data;

  if (
    !response.ok ||
    result?.status !== true ||
    data?.reference !== reference ||
    typeof data.status !== 'string' ||
    !Number.isSafeInteger(data.amount) ||
    typeof data.currency !== 'string'
  ) {
    throw new Error(
      'Unable to verify this payment with Paystack.'
    );
  }

  const verification = await db.rpc(
    'record_store_payment_verification',

    {
      p_reference: reference,

      p_provider_status: data.status,

      p_amount_minor: data.amount,

      p_currency: data.currency,

      p_provider_id:
        data.id != null
          ? String(data.id)
          : null,
    }
  );

  if (verification.error) {
    throw verification.error;
  }

  return verification.data as string;
}