
import { NextRequest, NextResponse } from 'next/server';
import {
  getStoreDatabase,
  hashTrackingSecret,
  secureCompare,
  getVerificationUrl,
} from '@/lib/store-server';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const headers = {
    'Cache-Control': 'no-store',
  };

  try {
    const body = await request.json();

    const reference =
      typeof body.tracking_reference === 'string'
        ? body.tracking_reference.trim().toUpperCase()
        : '';

    const secret =
      typeof body.tracking_secret === 'string'
        ? body.tracking_secret.trim().toLowerCase()
        : '';

    if (
      !/^ELI7-[A-F0-9]{16}$/.test(reference) ||
      !/^[a-f0-9]{32}$/.test(secret)
    ) {
      return NextResponse.json(
        { error: 'Invalid tracking credentials.' },
        { status: 400, headers }
      );
    }

    const supabase = getStoreDatabase();

    const { data: tracking, error: trackingError } =
      await supabase
        .from('store_order_tracking')
        .select(
          'order_id, tracking_reference, tracking_secret_hash, order_status, updated_at'
        )
        .eq('tracking_reference', reference)
        .maybeSingle();

    if (trackingError) {
      throw new Error('Tracking lookup failed.');
    }

    if (
      !tracking ||
      !secureCompare(
        tracking.tracking_secret_hash,
        hashTrackingSecret(secret)
      )
    ) {
      return NextResponse.json(
        { error: 'Order not found or tracking code is incorrect.' },
        { status: 404, headers }
      );
    }

    const { data: order, error: orderError } =
      await supabase
        .from('store_orders')
        .select(
          'id, product_id, size, color, quantity, total_price, created_at'
        )
        .eq('id', tracking.order_id)
        .maybeSingle();

    if (orderError || !order) {
      throw new Error('Order lookup failed.');
    }

    const { data: product, error: productError } =
      await supabase
        .from('store_products')
        .select('title, image_url, color_images')
        .eq('id', order.product_id)
        .maybeSingle();

    if (productError) {
      throw new Error('Product lookup failed.');
    }

    const { data: items, error: itemsError } =
      await supabase
        .from('merchandise_items')
        .select(`
          id,
          release_id,
          product_title,
          serial_number,
          qr_token,
          qr_status,
          item_status
        `)
        .eq('order_id', tracking.order_id)
        .order('serial_number', { ascending: true });

    if (itemsError) {
      throw new Error('Merchandise lookup failed.');
    }

    const releaseIds = [
      ...new Set((items || []).map((item) => item.release_id)),
    ];

    let releases: {
      id: string;
      release_name: string;
      edition_size: number;
    }[] = [];

    if (releaseIds.length) {
      const { data, error } = await supabase
        .from('merchandise_releases')
        .select('id, release_name, edition_size')
        .in('id', releaseIds);

      if (error) {
        throw new Error('Release lookup failed.');
      }

      releases = data || [];
    }

    return NextResponse.json(
      {
        success: true,
        tracking_reference: tracking.tracking_reference,
        status: tracking.order_status,
        updated_at: tracking.updated_at,

        order: {
          product_title: product?.title || 'ELI7 Merchandise',
          image_url:
            product?.color_images?.[order.color || ''] ||
            product?.image_url ||
            null,
          size: order.size,
          color: order.color,
          quantity: order.quantity,
          total_price: order.total_price,
          created_at: order.created_at,
        },

        items: (items || []).map((item) => {
          const release = releases.find(
            (entry) => entry.id === item.release_id
          );

          return {
            id: item.id,
            product_title: item.product_title,
            serial_number: item.serial_number,
            release_name: release?.release_name || '',
            edition_size: release?.edition_size || null,
            qr_status: item.qr_status,
            item_status: item.item_status,

            verification_url:
              item.qr_status === 'active'
                ? getVerificationUrl(item.qr_token)
                : null,
          };
        }),
      },
      { headers }
    );
  } catch {
    return NextResponse.json(
      { error: 'Unable to retrieve your order. Please try again.' },
      { status: 500, headers }
    );
  }
}
