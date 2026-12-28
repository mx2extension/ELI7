import { NextRequest, NextResponse } from 'next/server';

import {
  MLCInputError,
  quoteMLCPayment,
  publicQuote,
  startMLCPayment,
  recoverMLCPayment,
} from '@/lib/mlc-payment-server';

import {
  getStoreDatabase,
  secureCompare,
  hashTrackingSecret,
} from '@/lib/store-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function reply(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: {
      'Cache-Control': 'no-store',
    },
  });
}

function isAdmin(request: NextRequest) {
  const expected = process.env.ADMIN_PASSWORD;
  const supplied = request.headers.get('x-admin-password');

  if (!expected || !supplied || supplied.length > 50000) {
    return false;
  }

  try {
    const password = decodeURIComponent(supplied);

    if (password.length > 4096) return false;

    return secureCompare(
      hashTrackingSecret(expected),
      hashTrackingSecret(password)
    );

  } catch {
    return false;
  }
}

export async function GET(request: NextRequest) {
  try {
    if (!isAdmin(request)) {
      return reply(
        { error: 'Administrator access required.' },
        401
      );
    }

    const raw = Number(
      request.nextUrl.searchParams.get('page') || '1'
    );

    const page =
      Number.isSafeInteger(raw) && raw > 0
        ? Math.min(raw, 100000)
        : 1;

    const from = (page - 1) * 20;

    const { data, count, error } =
      await getStoreDatabase()
        .from('mlc_checkout_payments')
        .select(
          `
          reference,
          kind,
          email,
          amount_minor,
          base_minor,
          shipping_minor,
          extra_minor,
          currency,
          status,
          provider_status,
          mode,
          order_reference,
          created_at,
          paid_at
          `,
          { count: 'exact' }
        )
        .order('created_at', { ascending: false })
        .range(from, from + 19);

    if (error) throw error;

    return reply({
      success: true,
      payments: data || [],
      total: count || 0,
      page,
    });

  } catch (error) {
    console.error('MLC payment register error:', error);

    return reply({
      error: 'Unable to load campaign payments.',
    }, 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    if (
      request.headers.get('origin') !==
      new URL(request.url).origin
    ) {
      return reply({ error: 'Invalid request origin.' }, 403);
    }

    const raw = await request.text();

    if (raw.length > 20000) {
      return reply({ error: 'Request is too large.' }, 400);
    }

    let body;

    try {
      body = JSON.parse(raw);
    } catch {
      return reply({ error: 'Invalid request format.' }, 400);
    }

    if (!body || typeof body !== 'object') {
      return reply({ error: 'Invalid checkout request.' }, 400);
    }

    switch (body.action) {

      case 'quote': {
        const quote = await quoteMLCPayment(body);

        return reply({
          success: true,
          quote: publicQuote(quote),
        });
      }

      case 'start': {
        const payment = await startMLCPayment(
          body,
          request.nextUrl.origin
        );

        return reply({
          success: true,
          payment,
        });
      }

      case 'verify': {
        const payment = await recoverMLCPayment(body);

        return reply({
          success: true,
          payment,
        });
      }

      default:
        return reply({ error: 'Invalid operation.' }, 400);
    }

  } catch (error) {
    if (error instanceof MLCInputError) {
      return reply({ error: error.message }, 400);
    }

    console.error('MLC checkout operation failed:', error);

    return reply({
      error:
        'Unable to complete checkout. Recover your payment before creating another one.',
    }, 500);
  }
}