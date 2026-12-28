import { NextRequest, NextResponse } from 'next/server';

import {
  getStoreDatabase,
  isStoreAdmin,
} from '@/lib/store-server';

import {
  clean,
  moneyToMinor,
  getLatestAttempt,
  getBookingQuote,
  verifyAndMarkStorePayment,
} from '@/lib/store-payment-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const PAGE_SIZE = 20;

const COLUMNS =
  'id,product_id,full_name,phone_number,email,delivery_address,size,color,quantity,total_price,cart_order_id,created_at,archived_at';

function reply(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,

    headers: {
      'Cache-Control': 'no-store',
    },
  });
}

function validText(value: unknown, max: number) {
  const text = clean(value);

  return text.length > 0 && text.length <= max;
}

function unwrap<T>(result: {
  data: T;
  error: unknown;
}): T {
  if (result.error) {
    throw result.error;
  }

  return result.data;
}

// --------------------------------------------------
// LOAD SHIPPING BOOKINGS
// --------------------------------------------------

export async function GET(request: NextRequest) {
  try {
    if (!(await isStoreAdmin())) {
      return reply(
        { error: 'Administrator access required.' },
        401
      );
    }

    const params = request.nextUrl.searchParams;

    const kind =
      params.get('kind') === 'single'
        ? 'single'
        : 'cart';

    const archived =
      params.get('archived') === '1';

    const page = Number(
      params.get('page') || '0'
    );

    if (
      !Number.isSafeInteger(page) ||
      page < 0 ||
      page > 100000
    ) {
      return reply(
        { error: 'Invalid page.' },
        400
      );
    }

    const db = getStoreDatabase();
    const start = page * PAGE_SIZE;

    let groupQuery = db
      .from('store_cart_orders')
      .select(
        'id,tracking_reference,created_at,archived_at'
      );

    let singleQuery = db
      .from('store_orders')
      .select(COLUMNS)
      .is('cart_order_id', null);

    if (archived) {
      groupQuery = groupQuery.not(
        'archived_at',
        'is',
        null
      );

      singleQuery = singleQuery.not(
        'archived_at',
        'is',
        null
      );
    } else {
      groupQuery = groupQuery.is(
        'archived_at',
        null
      );

      singleQuery = singleQuery.is(
        'archived_at',
        null
      );
    }

    const groups =
      kind === 'cart'
        ? unwrap(
            await groupQuery
              .order('created_at', {
                ascending: false,
              })
              .order('id')
              .range(start, start + PAGE_SIZE)
          ) || []
        : [];

    const singles =
      kind === 'single'
        ? unwrap(
            await singleQuery
              .order('created_at', {
                ascending: false,
              })
              .order('id')
              .range(start, start + PAGE_SIZE)
          ) || []
        : [];

    const hasMore =
      (
        kind === 'cart'
          ? groups
          : singles
      ).length > PAGE_SIZE;

    const parents = groups.slice(
      0,
      PAGE_SIZE
    );

    const rows =
      kind === 'cart' && parents.length
        ? unwrap(
            await db
              .from('store_orders')
              .select(COLUMNS)
              .in(
                'cart_order_id',
                parents.map((group) => group.id)
              )
              .order('created_at')
              .limit(1000)
          ) || []
        : singles.slice(0, PAGE_SIZE);

    const tracking = rows.length
      ? unwrap(
          await db
            .from('store_order_tracking')
            .select(
              'order_id,tracking_reference,order_status'
            )
            .in(
              'order_id',
              rows.map((order) => order.id)
            )
        ) || []
      : [];

    const productIds = [
      ...new Set(
        rows.map((order) => order.product_id)
      ),
    ];

    const products = productIds.length
      ? unwrap(
          await db
            .from('store_products')
            .select('id,title')
            .in('id', productIds)
        ) || []
      : [];

    const locations = unwrap(
      await db
        .from('store_dispatch_locations')
        .select('*')
        .order('created_at')
        .limit(200)
    ) || [];

    const ids =
      kind === 'cart'
        ? parents.map((group) => group.id)
        : rows.map((order) => order.id);

    const column =
      kind === 'cart'
        ? 'cart_order_id'
        : 'order_id';

    const quotes = ids.length
      ? unwrap(
          await db
            .from('store_shipping_quotes')
            .select('*')
            .in(column, ids)
        ) || []
      : [];

    const bookings = await Promise.all(
      ids.map(async (id) => {
        const lines = rows.filter(
          (row) =>
            kind === 'cart'
              ? row.cart_order_id === id
              : row.id === id
        );

        const first = lines[0];

        const parent = parents.find(
          (group) => group.id === id
        );

        const quote =
          quotes.find(
            (entry) => entry[column] === id
          ) || null;

        const attempt = quote
          ? await getLatestAttempt(quote.id)
          : null;

        const items = lines.map((order) => ({
          id: order.id,

          title:
            products.find(
              (product) =>
                product.id === order.product_id
            )?.title || 'ELI7 Merchandise',

          size: order.size,
          color: order.color,
          quantity: order.quantity,
          total_price: order.total_price,

          status:
            tracking.find(
              (entry) =>
                String(entry.order_id) ===
                String(order.id)
            )?.order_status || 'unknown',
        }));

        return {
          id,
          kind,

          reference:
            parent?.tracking_reference ||
            tracking.find(
              (entry) =>
                String(entry.order_id) === String(id)
            )?.tracking_reference ||
            id,

          created_at:
            parent?.created_at ||
            first?.created_at,

          archived_at:
            parent?.archived_at ||
            first?.archived_at ||
            null,

          name: first?.full_name || '',
          phone: first?.phone_number || '',
          email: first?.email || '',
          address: first?.delivery_address || '',

          items,

          subtotal: lines.reduce(
            (total, order) =>
              total + Number(order.total_price),
            0
          ),

          quote,

          attempt: attempt
            ? {
                reference: attempt.reference,
                status: attempt.status,

                provider_status:
                  attempt.provider_status,
              }
            : null,
        };
      })
    );

    return reply({
      success: true,
      bookings,
      locations,
      hasMore,
      archived,
    });
  } catch (error) {
    console.error(
      'Shipping admin lookup failed:',
      error
    );

    return reply(
      {
        error: 'Unable to load shipping bookings.',
      },
      500
    );
  }
}

// --------------------------------------------------
// SHIPPING ADMIN OPERATIONS
// --------------------------------------------------

export async function POST(request: NextRequest) {
  try {
    if (!(await isStoreAdmin())) {
      return reply(
        { error: 'Administrator access required.' },
        401
      );
    }

    if (
      request.headers.get('origin') !==
      new URL(request.url).origin
    ) {
      return reply(
        { error: 'Invalid request origin.' },
        403
      );
    }

    const body = await request.json();
    const db = getStoreDatabase();

    // --------------------------------------------------
    // SAVE DISPATCH LOCATION
    // --------------------------------------------------

    if (body.action === 'save_location') {
      if (
        !validText(body.label, 100) ||
        !validText(body.city, 100) ||
        !validText(body.country, 100)
      ) {
        return reply(
          {
            error: 'Enter a label, city and country.',
          },
          400
        );
      }

      unwrap(
        await db
          .from('store_dispatch_locations')
          .insert({
            label: clean(body.label),
            city: clean(body.city),
            country: clean(body.country),
          })
      );

      return reply({
        success: true,
      });
    }

    // --------------------------------------------------
    // TOGGLE DISPATCH LOCATION
    // --------------------------------------------------

    if (body.action === 'toggle_location') {
      if (
        !UUID.test(clean(body.id)) ||
        typeof body.active !== 'boolean'
      ) {
        return reply(
          {
            error: 'Invalid dispatch location.',
          },
          400
        );
      }

      unwrap(
        await db
          .from('store_dispatch_locations')
          .update({
            active: body.active,
          })
          .eq('id', body.id)
      );

      return reply({
        success: true,
      });
    }

    if (
      !['single', 'cart'].includes(body.kind) ||
      !UUID.test(clean(body.id))
    ) {
      return reply(
        {
          error: 'Invalid booking.',
        },
        400
      );
    }

    const booking = {
      kind: body.kind as 'single' | 'cart',
      id: clean(body.id),
    };

    // --------------------------------------------------
    // ARCHIVE BOOKING
    // --------------------------------------------------

    if (body.action === 'archive_booking') {
      if (body.confirmed !== true) {
        return reply(
          {
            error: 'Archive confirmation required.',
          },
          400
        );
      }

      const { data, error } = await db.rpc(
        'archive_store_admin_record',
        {
          p_kind: booking.kind,
          p_id: booking.id,
        }
      );

      if (error) {
        return reply(
          {
            error:
              error.code === 'P0001'
                ? error.message
                : 'Unable to archive booking. Please retry.',
          },
          409
        );
      }

      return reply({
        success: true,
        archived: Number(data),
      });
    }

    // --------------------------------------------------
    // SAVE MANUAL SHIPPING QUOTE
    // --------------------------------------------------

    if (body.action === 'save_quote') {
      const duties = clean(body.duties);

      if (
        !UUID.test(clean(body.dispatch_id)) ||
        !validText(body.courier, 100) ||
        ![
          'not_applicable',
          'included',
          'not_included',
        ].includes(duties) ||
        clean(body.delivery_estimate).length > 120 ||
        clean(body.customer_note).length > 500
      ) {
        return reply(
          {
            error: 'Invalid shipping quote details.',
          },
          400
        );
      }

      let amount: number;

      try {
        amount = moneyToMinor(body.shipping);
      } catch {
        return reply(
          {
            error: 'Enter a valid shipping fee (NGN).',
          },
          400
        );
      }

      const saved = await db.rpc(
        'save_store_shipping_quote',
        {
          p_kind: booking.kind,
          p_id: booking.id,
          p_shipping_minor: amount,

          p_dispatch_id:
            clean(body.dispatch_id),

          p_courier:
            clean(body.courier),

          p_delivery_estimate:
            clean(body.delivery_estimate),

          p_duties: duties,

          p_customer_note:
            clean(body.customer_note),
        }
      );

      if (saved.error) {
        return reply(
          {
            error:
              'Unable to save quote. Check that the order is active, the dispatch location is enabled and no payment is pending or completed.',
          },
          409
        );
      }

      return reply({
        success: true,
      });
    }

    // --------------------------------------------------
    // VERIFY PAYMENT
    // Also available for archived bookings.
    // --------------------------------------------------

    if (body.action === 'refresh_payment') {
      const quote = await getBookingQuote(booking);

      if (!quote) {
        return reply(
          { error: 'No quotation yet.' },
          404
        );
      }

      const attempt = await getLatestAttempt(
        quote.id
      );

      if (!attempt) {
        return reply(
          { error: 'No payment attempt yet.' },
          404
        );
      }

      const status =
        await verifyAndMarkStorePayment(
          attempt.reference
        );

      return reply({
        success: true,
        status,
      });
    }

    return reply(
      {
        error: 'Invalid operation.',
      },
      400
    );
  } catch (error) {
    console.error(
      'Shipping admin operation failed:',
      error
    );

    return reply(
      {
        error:
          'Unable to complete operation. Reconcile uncertain payments with Paystack before collecting money again.',
      },
      400
    );
  }
}