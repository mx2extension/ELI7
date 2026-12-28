import { NextRequest, NextResponse } from 'next/server';
import { createHash } from 'node:crypto';

import {
  getStoreDatabase,
  generateTrackingCredentials,
  hashTrackingSecret,
} from '@/lib/store-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const headers = {
  'Cache-Control': 'no-store',
};

function clean(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function reply(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers,
  });
}

// --------------------------------------------------
// API AVAILABILITY CHECK
// --------------------------------------------------

export async function GET() {
  return reply({
    success: true,
    message: 'Cart booking endpoint is available.',
  });
}

// --------------------------------------------------
// CREATE SHOPPING CART ORDER
// --------------------------------------------------

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body || typeof body !== 'object') {
      return reply({
        error: 'Invalid booking details.',
      }, 400);
    }

    const fullName = clean(body.full_name);
    const phone = clean(body.phone_number);
    const email = clean(body.email);
    const address = clean(body.delivery_address);

    const requestId =
      clean(body.request_id).toLowerCase();

    const secret =
      clean(body.tracking_secret).toLowerCase();

    // --------------------------------------------------
    // VALIDATE CUSTOMER DETAILS
    // --------------------------------------------------

    if (
      !fullName ||
      fullName.length > 150 ||
      !phone ||
      phone.length > 40 ||
      email.length > 254 ||
      (
        email &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      ) ||
      !address ||
      address.length > 1000 ||
      !UUID.test(requestId) ||
      !/^[a-f0-9]{32}$/.test(secret) ||
      !Array.isArray(body.items) ||
      body.items.length < 1 ||
      body.items.length > 20
    ) {
      return reply({
        error: 'Please provide valid contact and cart details.',
      }, 400);
    }

    // --------------------------------------------------
    // VALIDATE CART ITEMS
    // --------------------------------------------------

    const items: {
      product_id: string;
      size: string;
      color: string;
      quantity: number;
    }[] = [];

    const variants = new Set<string>();

    for (const item of body.items) {
      if (!item || typeof item !== 'object') {
        return reply({
          error: 'Invalid cart item.',
        }, 400);
      }

      const productId =
        clean(item.product_id).toLowerCase();

      const size = clean(item.size);
      const color = clean(item.color);
      const quantity = item.quantity;

      const key = JSON.stringify([
        productId,
        size,
        color,
      ]);

      if (
        !UUID.test(productId) ||
        !size ||
        size.length > 100 ||
        !color ||
        color.length > 100 ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 99 ||
        variants.has(key)
      ) {
        return reply({
          error: 'Check your cart quantities and product options.',
        }, 400);
      }

      variants.add(key);

      items.push({
        product_id: productId,
        size,
        color,
        quantity,
      });
    }

    // --------------------------------------------------
    // PREVENT DUPLICATE BOOKINGS
    // --------------------------------------------------

    items.sort((a, b) => {
      const first = JSON.stringify([
        a.product_id,
        a.size,
        a.color,
      ]);

      const second = JSON.stringify([
        b.product_id,
        b.size,
        b.color,
      ]);

      return first < second
        ? -1
        : first > second
          ? 1
          : 0;
    });

    const fingerprint = createHash('sha256')
      .update(
        JSON.stringify({
          full_name: fullName,
          phone_number: phone,
          email,
          delivery_address: address,
          items,
        })
      )
      .digest('hex');

    // --------------------------------------------------
    // GENERATE TRACKING CREDENTIALS
    // --------------------------------------------------

    const tracking = generateTrackingCredentials();

    const reference = tracking.reference.replace(
      'ELI7-',
      'ELI7-CART-'
    );

    const children = items.map((item) => {
      const credentials =
        generateTrackingCredentials();

      return {
        ...item,
        tracking_reference: credentials.reference,
        tracking_secret_hash: credentials.secretHash,
      };
    });

    // --------------------------------------------------
    // SAVE CART ORDER TO SUPABASE
    // --------------------------------------------------

    const db = getStoreDatabase();

    const { data, error } = await db.rpc(
      'create_tracked_store_cart_order',
      {
        p_request_id: requestId,

        p_request_fingerprint: fingerprint,

        p_tracking_reference: reference,

        p_tracking_secret_hash:
          hashTrackingSecret(secret),

        p_full_name: fullName,

        p_phone_number: phone,

        p_email: email || null,

        p_delivery_address: address,

        p_items: children,
      }
    );

    if (error) {
      console.error(
        'Cart booking failed:',
        error.code,
        error.message
      );

      return reply({
        error:
          'Unable to book your cart. Check that all products and options are still available, then retry.',
      }, 400);
    }

    if (!data?.order_id || !data?.tracking_reference) {
      console.error(
        'Cart booking returned an unexpected result.'
      );

      return reply({
        error:
          'Booking could not be confirmed. Retry with the same details.',
      }, 500);
    }

    // --------------------------------------------------
    // SUCCESSFUL BOOKING
    // --------------------------------------------------

    return reply({
      success: true,

      order_id: data.order_id,

      tracking_reference: data.tracking_reference,

      tracking_secret: secret,

      total_price: Number(data.total_price),

      quantity: Number(data.quantity),

      status: 'received',
    }, 201);

  } catch (error) {
    console.error('Cart booking route failed:', error);

    return reply({
      error:
        'Unable to confirm your booking. Please retry with the same details.',
    }, 500);
  }
}