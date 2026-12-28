import { NextRequest, NextResponse } from 'next/server';

import { getStoreDatabase } from '@/lib/store-server';

import {
  calculateStoreShipping,
} from '@/lib/store-shipping-rates';

import {
  authenticateStoreBooking,
  getBookingQuote,
  getLatestAttempt,
  newStorePaymentReference,
  clean,
  validPaymentEmail,
  initializeStorePaystack,
  safeCheckoutUrl,
  verifyAndMarkStorePayment,
  type Booking,
} from '@/lib/store-payment-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const TEST_NOTE =
  'Local payment test only. Not a delivery quotation.';

const UUID =
  /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;

const normal = (value: unknown) =>
  clean(value).toLowerCase();

// --------------------------------------------------
// RESPONSE HELPER
// --------------------------------------------------

function reply(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: {
      'Cache-Control': 'no-store',
    },
  });
}

// --------------------------------------------------
// PROTECT LIVE PAYMENTS FROM OLD TEST QUOTATIONS
// --------------------------------------------------

function localTest() {
  return (
    process.env.NODE_ENV === 'development' &&
    Boolean(
      process.env.PAYSTACK_SECRET_KEY?.startsWith(
        'sk_test_'
      )
    )
  );
}

// --------------------------------------------------
// AUTOMATIC SHIPPING QUOTATION
// --------------------------------------------------

async function createAutomaticQuote(
  booking: Booking
) {
  if (
    process.env.STORE_AUTO_SHIPPING_DISABLED === 'true'
  ) {
    return null;
  }

  const db = getStoreDatabase();

  const column =
    booking.kind === 'cart'
      ? 'cart_order_id'
      : 'id';

  // Retrieve the actual merchandise included
  // in the customer's booking.

  const orders = await db
    .from('store_orders')
    .select(
      'product_id,delivery_address,quantity,cart_order_id'
    )
    .eq(column, booking.id);

  if (orders.error) {
    throw orders.error;
  }

  const lines = orders.data || [];

  if (
    !lines.length ||
    (
      booking.kind === 'single' &&
      lines[0].cart_order_id
    )
  ) {
    return null;
  }

  const address = clean(
    lines[0].delivery_address
  );

  if (
    !address ||
    !lines.every(
      (line) =>
        clean(line.delivery_address) === address
    )
  ) {
    return null;
  }

  // --------------------------------------------------
  // IDENTIFY PRODUCT CATEGORIES
  // --------------------------------------------------

  const productIds = [
    ...new Set(
      lines.map(
        (line) => String(line.product_id)
      )
    ),
  ];

  const products = await db
    .from('store_products')
    .select('id,category')
    .in('id', productIds);

  if (products.error) {
    throw products.error;
  }

  const categories = new Map(
    (products.data || []).map(
      (product) => [
        String(product.id),
        clean(product.category),
      ]
    )
  );

  const items = lines.map((line) => ({
    category:
      categories.get(String(line.product_id)) || '',

    quantity: Number(line.quantity),
  }));

  // --------------------------------------------------
  // AUTOMATICALLY CALCULATE SHIPPING
  // --------------------------------------------------

  const rate = calculateStoreShipping(
    address,
    items
  );

  if (!rate) {
    return null;
  }

  // --------------------------------------------------
  // IDENTIFY THE EXISTING DISPATCH LOCATION
  // --------------------------------------------------

  const locations = await db
    .from('store_dispatch_locations')
    .select('id,label,city,country')
    .eq('active', true)
    .order('created_at')
    .limit(200);

  if (locations.error) {
    throw locations.error;
  }

  const origin = (locations.data || []).find(
    (location) =>
      normal(location.city) === 'bauchi' &&
      ['nigeria', 'ng'].includes(
        normal(location.country)
      )
  );

  // Current shipping tariffs apply to Bauchi dispatch.

  if (!origin || !UUID.test(origin.id)) {
    return null;
  }

  // --------------------------------------------------
  // RETRIEVE VERIFIED MERCHANDISE SUBTOTAL
  // --------------------------------------------------

  const subtotal = await db.rpc(
    'store_booking_total_minor',
    {
      p_kind: booking.kind,
      p_id: booking.id,
    }
  );

  if (subtotal.error) {
    throw subtotal.error;
  }

  const amount = Number(subtotal.data);

  if (
    !Number.isSafeInteger(amount) ||
    amount < 1
  ) {
    throw new Error(
      'Invalid merchandise subtotal.'
    );
  }

  // --------------------------------------------------
  // SAVE AUTOMATIC SHIPPING QUOTATION
  // --------------------------------------------------

  const customerNote =
    (rate.requiresAddressReview
      ? 'Your delivery charge is based on our destination tariff. You may complete payment now. Our team will contact you to confirm the address and courier availability before dispatch. If delivery is unavailable, we will arrange a refund.'
      : 'Delivery and handling calculated automatically from your destination and estimated packed merchandise weight.') +
    (
      rate.duties === 'not_included'
        ? ' Destination import duties and taxes are not included.'
        : ''
    );

  const saved = await db
    .from('store_shipping_quotes')
    .insert({
      order_id:
        booking.kind === 'single'
          ? booking.id
          : null,

      cart_order_id:
        booking.kind === 'cart'
          ? booking.id
          : null,

      subtotal_minor: amount,

      shipping_minor: rate.shippingMinor,

      dispatch_id: origin.id,

      dispatch_label:
        origin.label +
        ' — ' +
        origin.city +
        ', ' +
        origin.country,

      courier: rate.service,

      duties: rate.duties,

      delivery_estimate: '',

      customer_note: customerNote,

      expires_at: new Date(
        Date.now() + 7 * 86400000
      ).toISOString(),
    });

  // Do not overwrite an existing quotation.
  // Handles concurrent checkout requests safely.

  if (
    saved.error &&
    saved.error.code !== '23505'
  ) {
    throw saved.error;
  }

  return getBookingQuote(booking);
}

// --------------------------------------------------
// PAYMENT API
// --------------------------------------------------

export async function POST(
  request: NextRequest
) {
  try {
    const body = await request.json();

    if (
      !body ||
      ![
        'status',
        'refresh',
        'initialize',
      ].includes(body.action)
    ) {
      return reply(
        {
          error: 'Invalid payment operation.',
        },
        400
      );
    }

    // Verify the customer's private tracking credentials.

    const booking =
      await authenticateStoreBooking(body);

    if (!booking) {
      return reply(
        {
          error:
            'Order not found or private tracking code is incorrect.',
        },
        404
      );
    }

    // --------------------------------------------------
    // GET OR GENERATE SHIPPING QUOTATION
    // --------------------------------------------------

    let quote = await getBookingQuote(booking);

    if (
      !quote &&
      body.action !== 'initialize'
    ) {
      quote = await createAutomaticQuote(
        booking
      );
    }

    // Unsupported destinations, categories or large parcels
    // retain the existing manual quotation fallback.

    if (!quote) {
      if (body.action === 'initialize') {
        return reply(
          {
            error:
              'Shipping must be confirmed before payment.',
          },
          409
        );
      }

      return reply({
        success: true,
        quote: null,
        payment: null,
      });
    }

    // --------------------------------------------------
    // FETCH PAYMENT STATUS
    // --------------------------------------------------

    if (
      body.action === 'status' ||
      body.action === 'refresh'
    ) {
      let attempt = await getLatestAttempt(
        quote.id
      );

      let warning = '';

      if (
        body.action === 'refresh' &&
        attempt &&
        [
          'payment_pending',
          'paid',
        ].includes(quote.status)
      ) {
        try {
          await verifyAndMarkStorePayment(
            attempt.reference
          );

          quote = await getBookingQuote(
            booking
          );

          if (!quote) {
            throw new Error(
              'Missing shipping quotation.'
            );
          }

          attempt = await getLatestAttempt(
            quote.id
          );
        } catch {
          warning =
            'Payment could not be verified yet. Do not make a second payment.';
        }
      }

      return reply({
        success: true,

        quote,

        payment: attempt
          ? {
              status: attempt.status,

              can_resume:
                attempt.status === 'pending' &&
                Boolean(
                  safeCheckoutUrl(
                    attempt.authorization_url
                  )
                ),
            }
          : null,

        warning,
      });
    }

    // --------------------------------------------------
    // PREVENT OLD TEST QUOTES FROM USING LIVE PAYSTACK
    // --------------------------------------------------

    if (
      quote.customer_note === TEST_NOTE &&
      !localTest()
    ) {
      return reply(
        {
          error:
            'This test quotation cannot be paid in live mode.',
        },
        409
      );
    }

    // --------------------------------------------------
    // VALIDATE PAYMENT DETAILS
    // --------------------------------------------------

    const email = clean(body.email);

    if (!validPaymentEmail(email)) {
      return reply(
        {
          error: 'Enter a valid payment email.',
        },
        400
      );
    }

    if (
      !Number.isSafeInteger(
        body.quote_version
      ) ||
      body.quote_version !== quote.version
    ) {
      return reply(
        {
          error:
            'Your shipping quotation changed. Refresh before paying.',
        },
        409
      );
    }

    if (
      ['paid', 'review'].includes(
        quote.status
      )
    ) {
      return reply(
        {
          error:
            'This booking is not currently payable. Refresh the status.',
        },
        409
      );
    }

    // --------------------------------------------------
    // SECURELY RESERVE THE PAYMENT
    // --------------------------------------------------

    const reservation =
      await getStoreDatabase().rpc(
        'reserve_store_payment',
        {
          p_quote_id: quote.id,

          p_version: quote.version,

          p_reference:
            newStorePaymentReference(),

          p_email: email,
        }
      );

    if (
      reservation.error ||
      !reservation.data
    ) {
      return reply(
        {
          error:
            'Quotation expired, changed or is unavailable. Refresh before paying.',
        },
        409
      );
    }

    const attempt = reservation.data;

    // --------------------------------------------------
    // PREVENT DUPLICATE PAYMENT INITIALIZATION
    // --------------------------------------------------

    if (!attempt.created) {
      const url = safeCheckoutUrl(
        attempt.authorization_url
      );

      if (
        attempt.status === 'pending' &&
        url
      ) {
        return reply({
          success: true,
          authorization_url: url,
        });
      }

      return reply(
        {
          error:
            'Payment already being prepared. Check status before trying again.',
        },
        409
      );
    }

    // --------------------------------------------------
    // INITIALIZE PAYSTACK
    // --------------------------------------------------

    try {
      const url =
        await initializeStorePaystack(
          attempt.reference,
          Number(attempt.amount_minor),
          attempt.email
        );

      return reply({
        success: true,
        authorization_url: url,
      });
    } catch {
      return reply(
        {
          error:
            'Payment setup could not be confirmed. Check the payment status or contact the store. Do not pay twice.',
        },
        502
      );
    }
  } catch (error) {
    console.error(
      'Store checkout failed:',
      error
    );

    return reply(
      {
        error:
          'Unable to process store payment. Please refresh or contact the store.',
      },
      500
    );
  }
}