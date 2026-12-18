import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { supabaseAdmin } from '@/lib/paystack-server';

export const runtime = 'nodejs';

const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;
const MIN_NGN_AMOUNT = 500;

const NGN_PRESETS = [
  10000,
  50000,
  250000,
  500000,
  1000000,
];

const CURRENCY_CODE = /^[A-Z]{3}$/;

type DonationCurrency = string;

type CurrencyOption = {
  code: string;
  name: string;
  fractionDigits: number;
  presets: string[];
};

type ExchangeRates = {
  rates: Record<string, number>;
  updatedAt: string;
};

const ALLOWED_FREQUENCIES = [
  'one_time',
  'daily',
  'weekly',
  'monthly',
  'bi_annually',
  'annually',
] as const;

type BillingFrequency =
  (typeof ALLOWED_FREQUENCIES)[number];

const PAYSTACK_INTERVAL_MAP: Record<
  Exclude<BillingFrequency, 'one_time'>,
  string
> = {
  daily: 'daily',
  weekly: 'weekly',
  monthly: 'monthly',
  bi_annually: 'biannually',
  annually: 'annually',
};

type DonationQuote = {
  requestedAmount: number;
  requestedCurrency: DonationCurrency;
  chargeAmount: number;
  chargeCurrency: 'NGN';
  amountInSubunit: number;
  exchangeRate: number;
  rateUpdatedAt: string | null;
};

class RequestError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message);
  }
}

// ==========================================
// CURRENCY VALIDATION
// ==========================================

function parseCurrency(
  value: unknown
): DonationCurrency {
  if (
    typeof value !== 'string' &&
    value !== undefined &&
    value !== null
  ) {
    throw new RequestError(
      'Select a supported donation currency.',
      400
    );
  }

  const currency = String(value ?? 'NGN')
    .trim()
    .toUpperCase();

  if (!CURRENCY_CODE.test(currency)) {
    throw new RequestError(
      'Select a supported donation currency.',
      400
    );
  }

  return currency;
}

// ==========================================
// CURRENCY DECIMAL PRECISION
// ==========================================

function fractionDigits(
  currency: DonationCurrency
): number {
  return (
    new Intl.NumberFormat('en', {
      style: 'currency',
      currency,
    }).resolvedOptions().maximumFractionDigits ?? 2
  );
}

// ==========================================
// AMOUNT VALIDATION
// ==========================================

function parseAmount(
  value: unknown,
  currency: DonationCurrency
): number {
  if (
    typeof value !== 'string' &&
    typeof value !== 'number'
  ) {
    throw new RequestError(
      'Enter a valid donation amount.',
      400
    );
  }

  const digits = fractionDigits(currency);
  const raw = String(value).trim();

  const pattern =
    digits === 0
      ? /^\d+$/
      : new RegExp(
          `^\\d+(?:\\.\\d{1,${digits}})?$`
        );

  if (!pattern.test(raw)) {
    throw new RequestError(
      digits === 0
        ? `Enter a whole-number amount in ${currency}.`
        : `Enter a valid amount with no more than ${digits} decimal places.`,
      400
    );
  }

  const amount = Number(raw);

  if (
    !Number.isFinite(amount) ||
    amount <= 0 ||
    !Number.isSafeInteger(
      Math.round(amount * 10 ** digits)
    )
  ) {
    throw new RequestError(
      'The donation amount is too large or invalid.',
      400
    );
  }

  return amount;
}

// ==========================================
// GLOBAL EXCHANGE RATE PROVIDER
// ==========================================

async function getExchangeRates(): Promise<ExchangeRates> {
  try {
    const response = await fetch(
      'https://open.er-api.com/v6/latest/USD',
      {
        next: {
          revalidate: 3600,
        },
        signal: AbortSignal.timeout(10000),
      }
    );

    if (!response.ok) {
      throw new Error('FX request failed');
    }

    const data = await response.json();

    const updatedAt =
      Number(data?.time_last_update_unix) * 1000;

    const age = Date.now() - updatedAt;

    if (
      data?.result !== 'success' ||
      data?.base_code !== 'USD' ||
      !data?.rates ||
      typeof data.rates !== 'object' ||
      Array.isArray(data.rates) ||
      !Number.isFinite(updatedAt) ||
      age < -300000 ||
      age > 48 * 60 * 60 * 1000
    ) {
      throw new Error('Invalid or stale FX feed');
    }

    const rates: Record<string, number> =
      Object.create(null);

    for (const [code, value] of Object.entries(
      data.rates
    )) {
      if (
        CURRENCY_CODE.test(code) &&
        typeof value === 'number' &&
        Number.isFinite(value) &&
        value > 0
      ) {
        rates[code] = value;
      }
    }

    rates.USD = 1;

    if (!rates.NGN) {
      throw new Error('NGN rate missing');
    }

    return {
      rates,
      updatedAt: new Date(updatedAt).toISOString(),
    };
  } catch {
    throw new RequestError(
      'Exchange rates are temporarily unavailable. Try again or donate directly in NGN.',
      503
    );
  }
}

// ==========================================
// GENERATE CURRENCY-SPECIFIC AMOUNT PRESETS
// ==========================================

function currencyOption(
  code: string,
  ngnPerUnit: number
): CurrencyOption {
  const digits = fractionDigits(code);

  const labels = new Intl.DisplayNames(['en'], {
    type: 'currency',
  });

  let presets: string[];

  if (code === 'NGN') {
    presets = NGN_PRESETS.map(String);
  } else if (
    ['USD', 'GBP', 'EUR'].includes(code)
  ) {
    presets = [
      '10',
      '50',
      '100',
      '250',
      '500',
      '1000',
    ].filter(
      (value) =>
        Number(value) * ngnPerUnit >= MIN_NGN_AMOUNT
    );
  } else {
    const smallestUnit = 10 ** -digits;

    presets = NGN_PRESETS.map((ngn) => {
      const local = ngn / ngnPerUnit;

      const magnitude =
        10 ** Math.floor(Math.log10(local));

      const normalized = local / magnitude;

      const nice =
        [1, 2, 5, 10].find(
          (n) => n >= normalized
        ) ?? 10;

      const value = Math.max(
        smallestUnit,
        nice * magnitude
      );

      const rounded =
        Math.ceil(
          value / smallestUnit - 1e-9
        ) * smallestUnit;

      return String(
        Number(rounded.toFixed(digits))
      );
    }).filter(
      (value) =>
        Number.isFinite(Number(value)) &&
        Number(value) * ngnPerUnit >=
          MIN_NGN_AMOUNT
    );
  }

  return {
    code,
    name: labels.of(code) || code,
    fractionDigits: digits,
    presets: [...new Set(presets)],
  };
}

// ==========================================
// GET: FETCH ALL SUPPORTED GLOBAL CURRENCIES
// ==========================================

// Powers the searchable currency dropdown.
// No donation record or payment is created here.

export async function GET() {
  try {
    const { rates } = await getExchangeRates();

    const currencies = Object.keys(rates)
      .map((code) =>
        currencyOption(
          code,
          rates.NGN / rates[code]
        )
      )
      .sort((a, b) =>
        a.code.localeCompare(b.code)
      );

    return NextResponse.json(
      { currencies },
      {
        headers: {
          'Cache-Control': 'no-store',
        },
      }
    );
  } catch (error) {
    return NextResponse.json(
      {
        currencies: [
          currencyOption('NGN', 1),
        ],

        error:
          error instanceof RequestError
            ? error.message
            : 'Unable to load international currencies. NGN donations are still available.',
      },
      {
        status:
          error instanceof RequestError
            ? error.status
            : 503,

        headers: {
          'Cache-Control': 'no-store',
        },
      }
    );
  }
}

// ==========================================
// CALCULATE NGN PAYMENT QUOTE
// ==========================================

// All selected currencies are entry currencies.
// Actual Paystack payments are processed in NGN.

async function calculateQuote(
  currency: DonationCurrency,
  amount: number
): Promise<DonationQuote> {
  let exchangeRate = 1;

  let rateUpdatedAt: string | null = null;

  if (currency !== 'NGN') {
    const data = await getExchangeRates();

    const rate = data.rates[currency];

    if (
      !Number.isFinite(rate) ||
      rate <= 0
    ) {
      throw new RequestError(
        'This currency is not supported by the exchange-rate provider.',
        400
      );
    }

    exchangeRate = data.rates.NGN / rate;

    rateUpdatedAt = data.updatedAt;
  }

  const amountInSubunit = Math.round(
    amount * exchangeRate * 100
  );

  if (
    !Number.isSafeInteger(amountInSubunit) ||
    amountInSubunit <= 0
  ) {
    throw new RequestError(
      'The converted donation amount is too large or invalid.',
      400
    );
  }

  if (
    amountInSubunit <
    MIN_NGN_AMOUNT * 100
  ) {
    throw new RequestError(
      `The minimum donation is ₦${MIN_NGN_AMOUNT.toLocaleString(
        'en-NG'
      )} (or its equivalent).`,
      400
    );
  }

  return {
    requestedAmount: amount,
    requestedCurrency: currency,
    chargeAmount: amountInSubunit / 100,
    chargeCurrency: 'NGN',
    amountInSubunit,
    exchangeRate,
    rateUpdatedAt,
  };
}

// ==========================================
// CREATE RECURRING PAYSTACK DONATION PLAN
// ==========================================

async function createDynamicPaystackPlan(params: {
  amountInKobo: number;
  frequency: Exclude<
    BillingFrequency,
    'one_time'
  >;
  purpose: string;
}): Promise<string> {
  const interval =
    PAYSTACK_INTERVAL_MAP[params.frequency];

  const nairaAmount = (
    params.amountInKobo / 100
  ).toLocaleString('en-NG');

  const planResponse = await fetch(
    'https://api.paystack.co/plan',
    {
      method: 'POST',

      headers: {
        Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
        'Content-Type': 'application/json',
      },

      body: JSON.stringify({
        name: `ELI7 ${interval.toUpperCase()} - ₦${nairaAmount}`,

        description: `Recurring (${interval}) donation: ${params.purpose}`,

        amount: params.amountInKobo,

        interval,

        currency: 'NGN',
      }),

      cache: 'no-store',

      signal: AbortSignal.timeout(20000),
    }
  );

  const result = await planResponse
    .json()
    .catch(() => null);

  if (
    !planResponse.ok ||
    !result?.status ||
    !result?.data?.plan_code
  ) {
    console.error(
      'Paystack plan creation failed:',
      planResponse.status
    );

    throw new RequestError(
      'Unable to set up the recurring donation. Please try again.',
      502
    );
  }

  return result.data.plan_code;
}

// ==========================================
// POST: INITIALIZE PAYSTACK PAYMENT
// ==========================================

export async function POST(
  request: NextRequest
) {
  let donationId: string | null = null;

  let initialized = false;

  try {
    // ==========================================
    // 1. VALIDATE REQUEST
    // ==========================================

    const body = await request
      .json()
      .catch(() => null);

    if (
      !body ||
      typeof body !== 'object' ||
      Array.isArray(body)
    ) {
      throw new RequestError(
        'Invalid donation request.',
        400
      );
    }

    const action =
      body.action ?? 'initialize';

    if (
      action !== 'quote' &&
      action !== 'initialize'
    ) {
      throw new RequestError(
        'Invalid payment action.',
        400
      );
    }

    const currency = parseCurrency(
      body.currency
    );

    const amount = parseAmount(
      body.amount,
      currency
    );

    // ==========================================
    // 2. RETURN CURRENCY CONVERSION QUOTE
    // ==========================================

    if (action === 'quote') {
      const quote = await calculateQuote(
        currency,
        amount
      );

      return NextResponse.json(
        { quote },
        {
          headers: {
            'Cache-Control': 'no-store',
          },
        }
      );
    }

    // ==========================================
    // 3. VERIFY PAYSTACK CONFIGURATION
    // ==========================================

    if (!PAYSTACK_SECRET_KEY) {
      throw new RequestError(
        'Paystack is not configured on the server.',
        500
      );
    }

    // ==========================================
    // 4. READ DONOR INFORMATION
    // ==========================================

    const donorName = String(
      body.donorName ?? ''
    ).trim();

    const email = String(body.email ?? '')
      .trim()
      .toLowerCase();

    const phone = String(
      body.phone ?? ''
    ).trim();

    const purpose =
      String(
        body.purpose ||
          'General Foundation Support'
      ).trim() ||
      'General Foundation Support';

    // ==========================================
    // 5. VALIDATE DONOR INFORMATION
    // ==========================================

    if (
      !donorName ||
      donorName.length > 200 ||
      email.length > 254 ||
      phone.length > 50 ||
      purpose.length > 250 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      throw new RequestError(
        'Please provide valid donor information.',
        400
      );
    }

    // ==========================================
    // 6. VALIDATE DONATION FREQUENCY
    // ==========================================

    const rawFrequency = String(
      body.frequency ?? 'one_time'
    )
      .trim()
      .toLowerCase()
      .replace(/[\s-]+/g, '_');

    if (
      !(
        ALLOWED_FREQUENCIES as readonly string[]
      ).includes(rawFrequency)
    ) {
      throw new RequestError(
        'Select a valid giving frequency.',
        400
      );
    }

    const frequency =
      rawFrequency as BillingFrequency;

    // ==========================================
    // 7. RECALCULATE ACTUAL PAYMENT AMOUNT
    // ==========================================

    const quote = await calculateQuote(
      currency,
      amount
    );

    const expectedSubunit =
      body.expectedAmountInSubunit;

    if (
      (
        currency !== 'NGN' ||
        frequency !== 'one_time' ||
        expectedSubunit !== undefined
      ) &&
      (
        !Number.isSafeInteger(expectedSubunit) ||
        expectedSubunit !== quote.amountInSubunit
      )
    ) {
      return NextResponse.json(
        {
          error:
            'Your checkout amount needs to be reconfirmed. Review the updated charge and continue.',

          quote,
        },
        {
          status: 409,

          headers: {
            'Cache-Control': 'no-store',
          },
        }
      );
    }

    // ==========================================
    // 8. CONFIRM RECURRING DONATION CONSENT
    // ==========================================

    if (
      frequency !== 'one_time' &&
      body.recurringConsent !== true
    ) {
      throw new RequestError(
        'Please confirm the recurring NGN charge before continuing.',
        400
      );
    }

    // ==========================================
    // 9. GENERATE UNIQUE PAYMENT REFERENCE
    // ==========================================

    const reference =
      `eli7-${randomUUID()}`;

    // ==========================================
    // 10. CREATE PENDING DONATION IN SUPABASE
    // ==========================================

    const {
      data: donation,
      error: insertError,
    } = await supabaseAdmin
      .from('donations')
      .insert({
        donor_name: donorName,

        email,

        phone: phone || null,

        amount: quote.chargeAmount,

        currency: quote.chargeCurrency,

        purpose,

        payment_status: 'pending',

        payment_reference: reference,
      })
      .select('id')
      .single();

    if (insertError || !donation) {
      console.error(
        'Donation record insert failed:',
        insertError?.code
      );

      throw new RequestError(
        'Could not create the donation record. Please try again.',
        500
      );
    }

    donationId = donation.id;

    // ==========================================
    // 11. CREATE RECURRING PAYMENT PLAN
    // ==========================================

    let planCode: string | undefined;

    if (frequency !== 'one_time') {
      planCode =
        await createDynamicPaystackPlan({
          amountInKobo:
            quote.amountInSubunit,

          frequency,

          purpose,
        });
    }

    // ==========================================
    // 12. CREATE WEBSITE CALLBACK URL
    // ==========================================

    const siteUrl = (
      process.env.NEXT_PUBLIC_SITE_URL ||
      request.nextUrl.origin
    ).replace(/\/$/, '');

    // ==========================================
    // 13. PREPARE PAYSTACK PAYMENT PAYLOAD
    // ==========================================

    const payload: Record<string, unknown> = {
      email,

      amount: quote.amountInSubunit,

      currency: quote.chargeCurrency,

      reference,

      callback_url:
        `${siteUrl}/donate/verify`,

      metadata: {
        donation_id: donation.id,

        donor_name: donorName,

        purpose,

        frequency,

        plan_code: planCode || null,

        requested_currency:
          quote.requestedCurrency,

        requested_amount:
          quote.requestedAmount,

        charge_currency:
          quote.chargeCurrency,

        charge_amount:
          quote.chargeAmount,

        exchange_rate:
          quote.exchangeRate,

        rate_updated_at:
          quote.rateUpdatedAt,

        custom_fields: [
          {
            display_name: 'Donation purpose',

            variable_name: 'donation_purpose',

            value: purpose,
          },
          {
            display_name: 'Giving frequency',

            variable_name: 'giving_frequency',

            value: frequency,
          },
        ],
      },
    };

    if (planCode) {
      payload.plan = planCode;

      payload.channels = ['card'];
    }

    // ==========================================
    // 14. INITIALIZE PAYSTACK TRANSACTION
    // ==========================================

    const paystackResponse = await fetch(
      'https://api.paystack.co/transaction/initialize',
      {
        method: 'POST',

        headers: {
          Authorization:
            `Bearer ${PAYSTACK_SECRET_KEY}`,

          'Content-Type':
            'application/json',
        },

        body: JSON.stringify(payload),

        cache: 'no-store',

        signal: AbortSignal.timeout(20000),
      }
    );

    const result = await paystackResponse
      .json()
      .catch(() => null);

    // ==========================================
    // 15. VALIDATE PAYSTACK RESPONSE
    // ==========================================

    if (
      !paystackResponse.ok ||
      !result?.status ||
      !result?.data?.authorization_url
    ) {
      console.error(
        'Paystack initialization failed:',
        paystackResponse.status
      );

      throw new RequestError(
        'Paystack could not initialize your payment. Please try again or use Bank Transfer.',
        502
      );
    }

    initialized = true;

    // ==========================================
    // 16. RETURN SECURE PAYMENT URL
    // ==========================================

    return NextResponse.json(
      {
        authorization_url:
          result.data.authorization_url,

        reference,

        frequency,

        plan_code: planCode || null,

        quote,
      },
      {
        headers: {
          'Cache-Control': 'no-store',
        },
      }
    );
  } catch (error) {
    // ==========================================
    // ERROR HANDLING
    // ==========================================

    console.error(
      'Paystack donation request failed:',

      error instanceof Error
        ? error.name
        : 'unknown'
    );

    if (donationId && !initialized) {
      try {
        const {
          error: updateError,
        } = await supabaseAdmin
          .from('donations')
          .update({
            payment_status: 'failed',
          })
          .eq('id', donationId)
          .eq('payment_status', 'pending');

        if (updateError) {
          console.error(
            'Could not update failed donation:',
            updateError.code
          );
        }
      } catch {
        console.error(
          'Could not update failed donation.'
        );
      }
    }

    return NextResponse.json(
      {
        error:
          error instanceof RequestError
            ? error.message
            : 'Unable to initialize payment. Please try again.',
      },
      {
        status:
          error instanceof RequestError
            ? error.status
            : 500,
      }
    );
  }
}