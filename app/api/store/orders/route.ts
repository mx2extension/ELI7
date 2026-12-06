
import { NextRequest, NextResponse } from 'next/server';
import {
  getStoreDatabase,
  generateTrackingCredentials,
} from '@/lib/store-server';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const clean = (value: unknown) =>
      typeof value === 'string' ? value.trim() : '';

    const productId = clean(body.product_id);
    const fullName = clean(body.full_name);
    const phoneNumber = clean(body.phone_number);
    const email = clean(body.email);
    const address = clean(body.delivery_address);
    const size = clean(body.size);
    const color = clean(body.color);
    const quantity = body.quantity;

    if (
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(productId) ||
      !fullName ||
      !phoneNumber ||
      !address ||
      !size ||
      !color ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 99
    ) {
      return NextResponse.json(
        { error: 'Please provide valid order details.' },
        { status: 400 }
      );
    }

    if (
      fullName.length > 150 ||
      phoneNumber.length > 40 ||
      email.length > 254 ||
      address.length > 1000 ||
      size.length > 100 ||
      color.length > 100
    ) {
      return NextResponse.json(
        { error: 'One or more fields are too long.' },
        { status: 400 }
      );
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    const supabase = getStoreDatabase();
    const tracking = generateTrackingCredentials();

    const { data, error } = await supabase.rpc(
      'create_tracked_store_order',
      {
        p_product_id: productId,
        p_full_name: fullName,
        p_phone_number: phoneNumber,
        p_email: email || null,
        p_delivery_address: address,
        p_size: size,
        p_color: color,
        p_quantity: quantity,
        p_tracking_reference: tracking.reference,
        p_tracking_secret_hash: tracking.secretHash,
      }
    );

    if (error) {
      console.error('Store order creation failed:', error.code);

      return NextResponse.json(
        { error: 'Unable to book this order. Please check the product options and try again.' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        order_id: data,
        tracking_reference: tracking.reference,
        tracking_secret: tracking.secret,
        status: 'received',
      },
      {
        status: 201,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  } catch {
    return NextResponse.json(
      { error: 'Unable to process your order.' },
      { status: 500 }
    );
  }
}
