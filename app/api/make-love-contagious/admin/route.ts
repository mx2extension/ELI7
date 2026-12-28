import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { createHash, timingSafeEqual } from 'node:crypto';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const PAYMENT_STATUSES = [
  'pending',
  'paid',
  'failed',
  'refunded',
];

const ORDER_STATUSES = [
  'pending',
  'confirmed',
  'printing',
  'ready',
  'dispatched',
  'delivered',
  'cancelled',
];

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error('Missing Supabase configuration.');
  }

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

function json(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: {
      'Cache-Control': 'no-store',
    },
  });
}

function unauthorized() {
  return json(
    { error: 'Administrator access required.' },
    401
  );
}

// ==================================================
// ADMIN PASSWORD VERIFICATION
// No cookies, sessions or Supabase Auth.
// ==================================================

function validAdminPassword(request: NextRequest) {
  const expected = process.env.ADMIN_PASSWORD;
  const header = request.headers.get('x-admin-password');

  if (!expected || !header || header.length > 50000) {
    return false;
  }

  try {
    const supplied = decodeURIComponent(header);

    if (supplied.length > 4096) {
      return false;
    }

    const digest = (value: string) =>
      createHash('sha256').update(value).digest();

    return timingSafeEqual(
      digest(supplied),
      digest(expected)
    );
  } catch {
    return false;
  }
}

function validOrigin(request: NextRequest) {
  const origin = request.headers.get('origin');

  if (!origin) return false;

  try {
    const host = new URL(origin).host;

    return host === request.nextUrl.host;
  } catch {
    return false;
  }
}

// ==================================================
// FETCH ORDERS
// ==================================================

export async function GET(request: NextRequest) {
  try {
    if (!validAdminPassword(request)) {
      return unauthorized();
    }

    const supabase = getSupabase();

    const rawPage = Number(
      request.nextUrl.searchParams.get('page') || '1'
    );

    const page =
      Number.isSafeInteger(rawPage) && rawPage > 0
        ? Math.min(rawPage, 100000)
        : 1;

    const pageSize = 50;
    const from = (page - 1) * pageSize;

    const { data, error, count } = await supabase
      .from('mlc_orders')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, from + pageSize - 1);

    if (error) {
      console.error('MLC admin fetch error:', error.code);

      return json(
        { error: 'Unable to fetch orders.' },
        500
      );
    }

    return json({
      orders: (data || []).map(order => ({
        ...order,
        total_amount:
          Number(order.total_amount || 0) +
          Number(order.additional_contribution || 0),
      })),
      total: count || 0,
      page,
      pageSize,
    });

  } catch (error) {
    console.error('MLC admin GET error:', error);

    return json(
      { error: 'Unable to load orders.' },
      500
    );
  }
}

// ==================================================
// UPDATE ORDER
// ==================================================

export async function PATCH(request: NextRequest) {
  try {
    if (!validAdminPassword(request)) {
      return unauthorized();
    }

    if (!validOrigin(request)) {
      return json(
        { error: 'Invalid request origin.' },
        403
      );
    }

    const raw = await request.text();

    if (raw.length > 20000) {
      return json(
        { error: 'Request is too large.' },
        400
      );
    }

    let body;

    try {
      body = JSON.parse(raw);
    } catch {
      return json(
        { error: 'Invalid request.' },
        400
      );
    }

    if (!body || typeof body !== 'object') {
      return json(
        { error: 'Invalid request.' },
        400
      );
    }

    const {
      id,
      payment_status,
      order_status,
      unit_price,
      delivery_fee,
      admin_notes,
    } = body;

    if (
      typeof id !== 'string' ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
    ) {
      return json(
        { error: 'Invalid order ID.' },
        400
      );
    }

    if (!PAYMENT_STATUSES.includes(payment_status)) {
      return json(
        { error: 'Invalid payment status.' },
        400
      );
    }

    if (!ORDER_STATUSES.includes(order_status)) {
      return json(
        { error: 'Invalid order status.' },
        400
      );
    }

    if (
      typeof unit_price !== 'number' ||
      !Number.isFinite(unit_price) ||
      unit_price < 0 ||
      unit_price > 100000000
    ) {
      return json(
        { error: 'Invalid shirt price.' },
        400
      );
    }

    if (
      typeof delivery_fee !== 'number' ||
      !Number.isFinite(delivery_fee) ||
      delivery_fee < 0 ||
      delivery_fee > 100000000
    ) {
      return json(
        { error: 'Invalid delivery fee.' },
        400
      );
    }

    if (
      typeof admin_notes !== 'string' ||
      admin_notes.length > 2000
    ) {
      return json(
        { error: 'Invalid administrator notes.' },
        400
      );
    }

    const supabase = getSupabase();

    const { data: existing, error: lookupError } =
      await supabase
        .from('mlc_orders')
        .select(
          'id, quantity, payment_status, unit_price, delivery_fee, payment_reference'
        )
        .eq('id', id)
        .maybeSingle();

    if (lookupError) {
      return json(
        { error: 'Unable to retrieve order.' },
        500
      );
    }

    if (!existing) {
      return json(
        { error: 'Order not found.' },
        404
      );
    }

    if (
      existing.payment_reference?.startsWith('ELI7-MLC-') &&
      (
        payment_status !== existing.payment_status ||
        unit_price !== Number(existing.unit_price) ||
        delivery_fee !== Number(existing.delivery_fee)
      )
    ) {
      return json({
        error: 'Paystack-confirmed pricing and payment status are locked.',
      }, 400);
    }

    // Prevent changes to the price of an already paid order.

    if (
      ['paid', 'refunded'].includes(existing.payment_status) &&
      (
        Number(existing.unit_price) !== unit_price ||
        Number(existing.delivery_fee) !== delivery_fee
      )
    ) {
      return json(
        {
          error:
            'The price of a paid or refunded order cannot be changed.',
        },
        400
      );
    }

    const total =
      unit_price * existing.quantity + delivery_fee;

    if (payment_status === 'paid' && total <= 0) {
      return json(
        {
          error:
            'Set the order price before marking it as paid.',
        },
        400
      );
    }

    const { data, error } = await supabase
      .from('mlc_orders')
      .update({
        payment_status,
        order_status,
        unit_price,
        delivery_fee,
        admin_notes: admin_notes.trim() || null,
      })
      .eq('id', id)
      .eq('payment_status', existing.payment_status)
      .eq('unit_price', existing.unit_price)
      .eq('delivery_fee', existing.delivery_fee)
      .select('*')
      .maybeSingle();

    if (error) {
      console.error('MLC update error:', error.code);

      return json(
        { error: 'Unable to update order.' },
        500
      );
    }

    if (!data) {
      return json(
        {
          error:
            'This order has changed. Refresh and try again.',
        },
        409
      );
    }

    return json({
      success: true,
      order: {
        ...data,
        total_amount:
          Number(data.total_amount || 0) +
          Number(data.additional_contribution || 0),
      },
    });

  } catch (error) {
    console.error('MLC admin PATCH error:', error);

    return json(
      { error: 'Unable to update order.' },
      500
    );
  }
}