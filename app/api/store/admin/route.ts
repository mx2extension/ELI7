import { NextRequest, NextResponse } from 'next/server';

import {
  getStoreDatabase,
  isStoreAdmin,
  getVerificationUrl,
  ORDER_STATUSES,
} from '@/lib/store-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const headers = {
  'Cache-Control': 'no-store',
};

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function reply(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers,
  });
}

// --------------------------------------------------
// IMAGE URL VALIDATION
// --------------------------------------------------

function validateImageUrl(value: unknown): string | null {
  if (typeof value !== 'string' || !value.trim()) {
    return null;
  }

  try {
    const url = new URL(value.trim());

    if (!['https:', 'http:'].includes(url.protocol)) {
      return null;
    }

    return url.toString();
  } catch {
    return null;
  }
}

// --------------------------------------------------
// FETCH ADMINISTRATION DATA
// --------------------------------------------------

export async function GET() {
  try {
    if (!(await isStoreAdmin())) {
      return reply(
        { error: 'Administrator access required.' },
        401
      );
    }

    const db = getStoreDatabase();

    const [
      products,
      orders,
      tracking,
      releases,
      items,
      scans,
      counts,
    ] = await Promise.all([
      db
        .from('store_products')
        .select('*')
        .order('created_at', { ascending: false }),

      db
        .from('store_orders')
        .select('*')
        .is('archived_at', null)
        .order('created_at', { ascending: false }),

      db
        .from('store_order_tracking')
        .select(
          'order_id, tracking_reference, order_status, updated_at'
        ),

      db
        .from('merchandise_releases')
        .select('*')
        .is('archived_at', null)
        .order('created_at', { ascending: false }),

      db
        .from('merchandise_items')
        .select('*')
        .is('archived_at', null)
        .order('serial_number', { ascending: true }),

      db
        .from('merchandise_scan_logs')
        .select('*')
        .order('scanned_at', { ascending: false })
        .limit(200),

      db.rpc('store_release_serial_counts'),
    ]);

    const failed = [
      products,
      orders,
      tracking,
      releases,
      items,
      scans,
      counts,
    ].find((result) => result.error);

    if (failed?.error) {
      throw failed.error;
    }

    const activeItems = items.data || [];

    const activeItemIds = new Set(
      activeItems.map((item) => String(item.id))
    );

    const releaseCounts = new Map<
      string,
      {
        allocated_count: number;
        active_allocated_count: number;
      }
    >();

    for (const entry of counts.data || []) {
      releaseCounts.set(
        String(entry.release_id),
        {
          allocated_count: Number(entry.serial_count),
          active_allocated_count:
            Number(entry.active_serial_count),
        }
      );
    }

    return reply({
      success: true,

      products: products.data || [],

      orders: (orders.data || []).map((order) => ({
        ...order,

        tracking:
          tracking.data?.find(
            (entry) =>
              String(entry.order_id) === String(order.id)
          ) || null,
      })),

      releases: (releases.data || []).map((release) => ({
        ...release,

        ...(
          releaseCounts.get(String(release.id)) || {
            allocated_count: 0,
            active_allocated_count: 0,
          }
        ),
      })),

      items: activeItems.map((item) => ({
        ...item,

        verification_url:
          getVerificationUrl(item.qr_token),
      })),

      scans: (scans.data || []).filter((scan) =>
        activeItemIds.has(
          String(
            scan.merchandise_item_id ||
            scan.item_id ||
            ''
          )
        )
      ),
    });

  } catch (error) {
    console.error('Store admin fetch failed:', error);

    return reply(
      {
        error: 'Unable to load store administration data.',
      },
      500
    );
  }
}

// --------------------------------------------------
// ADMINISTRATIVE OPERATIONS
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

    const { action, id } = body;

    switch (action) {

      // --------------------------------------------------
      // ARCHIVE RECORD
      // --------------------------------------------------

      case 'archive_record': {
        if (
          typeof id !== 'string' ||
          !UUID.test(id) ||
          !['qr', 'release', 'single', 'cart'].includes(
            body.kind
          ) ||
          body.confirmed !== true
        ) {
          return reply(
            { error: 'Invalid archive request.' },
            400
          );
        }

        const { data, error } = await db.rpc(
          'archive_store_admin_record',
          {
            p_kind: body.kind,
            p_id: id,
          }
        );

        if (error) throw error;

        return reply({
          success: true,
          archived: Number(data),
        });
      }

      // --------------------------------------------------
      // SAVE PRODUCT
      // --------------------------------------------------

      case 'save_product': {
        const p = body.product;

        const category =
          typeof p?.category === 'string'
            ? p.category
                .trim()
                .toLowerCase()
                .replace(/\s+/g, '-')
            : '';

        if (
          !p ||
          typeof p.title !== 'string' ||
          !p.title.trim() ||
          !category ||
          category.length > 80 ||
          category === 'all' ||
          !Number.isFinite(Number(p.price)) ||
          Number(p.price) <= 0 ||
          !Array.isArray(p.sizes) ||
          !p.sizes.length ||
          !Array.isArray(p.colors) ||
          !p.colors.length ||
          !p.color_images
        ) {
          return reply(
            { error: 'Invalid product details.' },
            400
          );
        }

        // Validate every individual colour image.

        const colorImages: Record<string, string> =
          Object.create(null);

        for (const color of p.colors) {
          if (
            typeof color !== 'string' ||
            typeof p.color_images[color] !== 'string'
          ) {
            return reply(
              { error: 'Invalid colour image.' },
              400
            );
          }

          const image = validateImageUrl(
            p.color_images[color]
          );

          if (!image) {
            return reply(
              {
                error: `Invalid image URL for ${color}.`,
              },
              400
            );
          }

          colorImages[color] = image;
        }

        // ----------------------------------------------
        // MAIN PRODUCT IMAGE
        // ----------------------------------------------

        let mainImage = colorImages[p.colors[0]];

        if (
          p.image_url !== undefined &&
          p.image_url !== null
        ) {
          if (typeof p.image_url !== 'string') {
            return reply(
              { error: 'Invalid main product image.' },
              400
            );
          }

          if (p.image_url.trim()) {
            const selectedImage = validateImageUrl(
              p.image_url
            );

            if (!selectedImage) {
              return reply(
                {
                  error: 'Please provide a valid main product image URL.',
                },
                400
              );
            }

            mainImage = selectedImage;
          }
        }

        const product = {
          title: p.title.trim(),

          category,

          price: Number(p.price),

          description: String(
            p.description || ''
          ).trim(),

          // Preserve the administrator's selected cover.
          image_url: mainImage,

          sizes: p.sizes,

          colors: p.colors,

          color_images: colorImages,
        };

        const result = id
          ? await db
              .from('store_products')
              .update(product)
              .eq('id', id)
          : await db
              .from('store_products')
              .insert({
                ...product,
                is_available: true,
              });

        if (result.error) {
          throw result.error;
        }

        break;
      }

      // --------------------------------------------------
      // TOGGLE PRODUCT
      // --------------------------------------------------

      case 'toggle_product': {
        if (
          typeof body.is_available !== 'boolean'
        ) {
          return reply(
            { error: 'Invalid availability.' },
            400
          );
        }

        const { error } = await db
          .from('store_products')
          .update({
            is_available: body.is_available,
          })
          .eq('id', id);

        if (error) throw error;

        break;
      }

      // --------------------------------------------------
      // DELETE PRODUCT
      // --------------------------------------------------

      case 'delete_product': {
        const [orders, releases] = await Promise.all([
          db
            .from('store_orders')
            .select('id', {
              count: 'exact',
              head: true,
            })
            .eq('product_id', id),

          db
            .from('merchandise_releases')
            .select('id', {
              count: 'exact',
              head: true,
            })
            .eq('product_id', id),
        ]);

        if (orders.error) throw orders.error;
        if (releases.error) throw releases.error;

        if (
          (orders.count || 0) > 0 ||
          (releases.count || 0) > 0
        ) {
          return reply(
            {
              error:
                'This product has orders or releases. Hide it instead of deleting it.',
            },
            400
          );
        }

        const { error } = await db
          .from('store_products')
          .delete()
          .eq('id', id);

        if (error) throw error;

        break;
      }

      // --------------------------------------------------
      // UPDATE ORDER STATUS
      // --------------------------------------------------

      case 'update_order': {
        if (
          !ORDER_STATUSES.some(
            (status) => status === body.status
          )
        ) {
          return reply(
            { error: 'Invalid order status.' },
            400
          );
        }

        const order = await db
          .from('store_orders')
          .select('id')
          .eq('id', id)
          .is('archived_at', null)
          .maybeSingle();

        if (order.error) {
          throw order.error;
        }

        if (!order.data) {
          return reply(
            {
              error:
                'Order not found or already archived.',
            },
            404
          );
        }

        const { error } = await db.rpc(
          'update_tracked_order_status',
          {
            p_order_id: id,
            p_status: body.status,
          }
        );

        if (error) throw error;

        break;
      }

      // --------------------------------------------------
      // CREATE RELEASE
      // --------------------------------------------------

      case 'create_release': {
        const editionSize = Number(body.edition_size);
        const serialStart = Number(body.serial_start);

        if (
          typeof body.release_name !== 'string' ||
          !body.release_name.trim() ||
          !body.product_id ||
          !Number.isSafeInteger(editionSize) ||
          editionSize < 1 ||
          editionSize > 100000 ||
          !Number.isSafeInteger(serialStart) ||
          serialStart < 1 ||
          serialStart > 100000000
        ) {
          return reply(
            { error: 'Invalid release details.' },
            400
          );
        }

        const {
          data: product,
          error: productError,
        } = await db
          .from('store_products')
          .select('id')
          .eq('id', body.product_id)
          .maybeSingle();

        if (productError) {
          throw productError;
        }

        if (!product) {
          return reply(
            { error: 'Product not found.' },
            404
          );
        }

        const { error } = await db
          .from('merchandise_releases')
          .insert({
            product_id: product.id,

            release_name: body.release_name.trim(),

            description: String(
              body.description || ''
            ).trim(),

            edition_size: editionSize,

            serial_start: serialStart,

            serial_end:
              serialStart + editionSize - 1,

            release_status: 'draft',
          });

        if (error) throw error;

        break;
      }

      // --------------------------------------------------
      // UPDATE RELEASE
      // --------------------------------------------------

      case 'update_release': {
        if (
          !['draft', 'active', 'closed'].includes(
            body.status
          )
        ) {
          return reply(
            { error: 'Invalid release status.' },
            400
          );
        }

        const { error } = await db
          .from('merchandise_releases')
          .update({
            release_status: body.status,
          })
          .eq('id', id)
          .is('archived_at', null);

        if (error) throw error;

        break;
      }

      // --------------------------------------------------
      // ALLOCATE MERCHANDISE ITEMS
      // --------------------------------------------------

      case 'allocate_items': {
        const { data, error } = await db.rpc(
          'allocate_merchandise_items',
          {
            p_order_id: body.order_id,
            p_release_id: body.release_id,
          }
        );

        if (error) throw error;

        return reply({
          success: true,
          allocated: data,
        });
      }

      // --------------------------------------------------
      // REVOKE QR CODE
      // --------------------------------------------------

      case 'revoke_qr': {
        const { error } = await db
          .from('merchandise_items')
          .update({
            qr_status: 'revoked',
          })
          .eq('id', id)
          .is('archived_at', null);

        if (error) throw error;

        break;
      }

      default:
        return reply(
          { error: 'Unknown operation.' },
          400
        );
    }

    return reply({
      success: true,
    });

  } catch (error: unknown) {
    console.error(
      'Store administration operation failed:',
      error
    );

    const message =
      typeof error === 'object' &&
      error !== null &&
      'message' in error
        ? String(error.message)
        : 'Unable to complete this operation.';

    return reply(
      { error: message },
      400
    );
  }
}