import {
  type NextRequest,
  NextResponse,
} from 'next/server';

import {
  getStoreDatabase,
  hashTrackingSecret,
  secureCompare,
  getVerificationUrl,
  ORDER_STATUSES,
} from '@/lib/store-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const headers = {
  'Cache-Control': 'no-store',
};

const invalid = () =>
  NextResponse.json(
    {
      error: 'Order not found or tracking code is incorrect.',
    },
    {
      status: 404,
      headers,
    }
  );

// --------------------------------------------------
// CALCULATE CART ORDER STATUS
// --------------------------------------------------

const progress = ORDER_STATUSES.filter(
  (status) => status !== 'cancelled'
);

function cartStatus(statuses: string[]) {
  const active = statuses.filter(
    (status) => status !== 'cancelled'
  );

  if (!active.length) {
    return 'cancelled';
  }

  return progress[
    Math.min(
      ...active.map((status) =>
        Math.max(
          0,
          progress.findIndex(
            (stage) => stage === status
          )
        )
      )
    )
  ] || 'received';
}

// --------------------------------------------------
// TRACK ORDERS
// --------------------------------------------------

export async function POST(
  request: NextRequest
) {
  try {
    const body = await request.json();

    const reference =
      typeof body?.tracking_reference === 'string'
        ? body.tracking_reference
            .trim()
            .toUpperCase()
        : '';

    const secret =
      typeof body?.tracking_secret === 'string'
        ? body.tracking_secret
            .trim()
            .toLowerCase()
        : '';

    if (
      !/^ELI7-(?:CART-)?[A-F0-9]{16}$/.test(reference) ||
      !/^[a-f0-9]{32}$/.test(secret)
    ) {
      return NextResponse.json(
        {
          error: 'Invalid tracking credentials.',
        },
        {
          status: 400,
          headers,
        }
      );
    }

    const db = getStoreDatabase();

    const isCart = reference.startsWith(
      'ELI7-CART-'
    );

    const secretHash =
      hashTrackingSecret(secret);

    const fields =
      'id, product_id, size, color, quantity, total_price, created_at';

    const statusFields =
      'order_id, order_status, updated_at';

    const secretFields =
      'order_id, order_status, updated_at, tracking_secret_hash';

    let orders: {
      id: string;
      product_id: string;
      size: string | null;
      color: string | null;
      quantity: number;
      total_price: number;
      created_at: string;
    }[] = [];

    let statuses: {
      order_id: string;
      order_status: string;
      updated_at: string;
    }[] = [];

    let createdAt = '';

    // --------------------------------------------------
    // TRACK CART BOOKING
    // --------------------------------------------------

    if (isCart) {
      const {
        data: group,
        error,
      } = await db
        .from('store_cart_orders')
        .select(
          'id, tracking_secret_hash, created_at'
        )
        .eq('tracking_reference', reference)
        .maybeSingle();

      if (error) throw error;

      if (
        !group ||
        !secureCompare(
          group.tracking_secret_hash,
          secretHash
        )
      ) {
        return invalid();
      }

      createdAt = group.created_at;

      const result = await db
        .from('store_orders')
        .select(fields)
        .eq('cart_order_id', group.id)
        .order('created_at', {
          ascending: true,
        })
        .order('id', {
          ascending: true,
        });

      if (
        result.error ||
        !result.data?.length
      ) {
        throw new Error(
          'Cart lookup failed.'
        );
      }

      orders = result.data;

      const tracking = await db
        .from('store_order_tracking')
        .select(statusFields)
        .in(
          'order_id',
          orders.map((order) => order.id)
        );

      if (tracking.error) {
        throw tracking.error;
      }

      statuses = tracking.data || [];

    } else {

      // --------------------------------------------------
      // TRACK EXISTING SINGLE-PRODUCT ORDER
      // --------------------------------------------------

      const {
        data: tracking,
        error,
      } = await db
        .from('store_order_tracking')
        .select(secretFields)
        .eq('tracking_reference', reference)
        .maybeSingle();

      if (error) throw error;

      if (
        !tracking ||
        !secureCompare(
          tracking.tracking_secret_hash,
          secretHash
        )
      ) {
        return invalid();
      }

      const result = await db
        .from('store_orders')
        .select(fields)
        .eq('id', tracking.order_id)
        .maybeSingle();

      if (
        result.error ||
        !result.data
      ) {
        throw new Error(
          'Order lookup failed.'
        );
      }

      orders = [result.data];

      statuses = [tracking];

      createdAt = result.data.created_at;
    }

    // --------------------------------------------------
    // VERIFY ORDER TRACKING RECORDS
    // --------------------------------------------------

    if (
      orders.some((order) =>
        !statuses.some((status) =>
          status.order_id === order.id
        )
      )
    ) {
      throw new Error(
        'Missing order tracking record.'
      );
    }

    // --------------------------------------------------
    // FETCH PRODUCTS AND MERCHANDISE
    // --------------------------------------------------

    const [
      productsResult,
      itemsResult,
    ] = await Promise.all([

      db
        .from('store_products')
        .select(
          'id, title, image_url, color_images'
        )
        .in(
          'id',
          [
            ...new Set(
              orders.map((order) =>
                order.product_id
              )
            ),
          ]
        ),

      db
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
        .in(
          'order_id',
          orders.map((order) => order.id)
        )
        .order('serial_number', {
          ascending: true,
        }),

    ]);

    if (
      productsResult.error ||
      itemsResult.error
    ) {
      throw new Error(
        'Merchandise lookup failed.'
      );
    }

    const items = itemsResult.data || [];

    const releaseIds = [
      ...new Set(
        items.map((item) => item.release_id)
      ),
    ];

    let releases: {
      id: string;
      release_name: string;
      edition_size: number;
    }[] = [];

    // --------------------------------------------------
    // FETCH MERCHANDISE RELEASES
    // --------------------------------------------------

    if (releaseIds.length) {
      const result = await db
        .from('merchandise_releases')
        .select(
          'id, release_name, edition_size'
        )
        .in('id', releaseIds);

      if (result.error) throw result.error;

      releases = result.data || [];
    }

    // --------------------------------------------------
    // FORMAT ORDER DETAILS
    // --------------------------------------------------

    const details = orders.map((order) => {
      const product =
        productsResult.data?.find(
          (entry) =>
            entry.id === order.product_id
        );

      const tracking = statuses.find(
        (entry) => entry.order_id === order.id
      )!;

      return {
        id: order.id,

        product_title:
          product?.title || 'ELI7 Merchandise',

        image_url:
          product?.color_images?.[
            order.color || ''
          ] ||
          product?.image_url ||
          null,

        size: order.size,

        color: order.color,

        quantity: order.quantity,

        total_price:
          Number(order.total_price),

        created_at: order.created_at,

        status: tracking.order_status,

        updated_at: tracking.updated_at,
      };
    });

    const status = isCart
      ? cartStatus(
          details.map((order) => order.status)
        )
      : details[0].status;

    const updatedAt = details.reduce(
      (latest, order) =>
        Date.parse(order.updated_at) >
        Date.parse(latest)
          ? order.updated_at
          : latest,

      details[0].updated_at
    );

    // --------------------------------------------------
    // ORDER SUMMARY
    // --------------------------------------------------

    const summary = isCart
      ? {
          product_title: 'Merchandise booking',

          image_url: null,

          size: null,

          color: null,

          quantity: orders.reduce(
            (sum, order) =>
              sum + Number(order.quantity),
            0
          ),

          total_price: orders.reduce(
            (sum, order) =>
              sum + Number(order.total_price),
            0
          ),

          created_at: createdAt,
        }

      : {
          product_title:
            details[0].product_title,

          image_url:
            details[0].image_url,

          size: details[0].size,

          color: details[0].color,

          quantity:
            details[0].quantity,

          total_price:
            details[0].total_price,

          created_at:
            details[0].created_at,
        };

    // --------------------------------------------------
    // RETURN SECURE TRACKING RESULT
    // --------------------------------------------------

    return NextResponse.json(
      {
        success: true,

        tracking_reference: reference,

        status,

        updated_at: updatedAt,

        order: summary,

        ...(isCart
          ? { orders: details }
          : {}),

        items: items.map((item) => {
          const release = releases.find(
            (entry) =>
              entry.id === item.release_id
          );

          return {
            id: item.id,

            product_title: item.product_title,

            serial_number: item.serial_number,

            release_name:
              release?.release_name || '',

            edition_size:
              release?.edition_size || null,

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
      {
        error: 'Unable to retrieve your order. Please try again.',
      },
      {
        status: 500,
        headers,
      }
    );
  }
}