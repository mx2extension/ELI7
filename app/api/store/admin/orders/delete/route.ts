import { NextRequest, NextResponse } from 'next/server';

import {
  getStoreDatabase,
  isStoreAdmin,
} from '@/lib/store-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function reply(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,

    headers: {
      'Cache-Control': 'no-store',
    },
  });
}

// --------------------------------------------------
// SECURE ADMINISTRATIVE DELETION
// --------------------------------------------------

export async function POST(request: NextRequest) {
  try {
    if (!(await isStoreAdmin())) {
      return reply(
        {
          error: 'Administrator access required.',
        },
        401
      );
    }

    if (
      request.headers.get('origin') !==
      new URL(request.url).origin
    ) {
      return reply(
        {
          error: 'Invalid request origin.',
        },
        403
      );
    }

    const body = await request.json();

    const id =
      typeof body?.id === 'string'
        ? body.id.trim()
        : '';

    const kind = body?.kind;

    if (
      !UUID.test(id) ||
      !['cart', 'single', 'release'].includes(kind) ||
      body?.confirmed !== true
    ) {
      return reply(
        {
          error: 'Invalid deletion request.',
        },
        400
      );
    }

    const db = getStoreDatabase();

    // --------------------------------------------------
    // DELETE UNUSED RELEASE OR UNPAID BOOKING
    // --------------------------------------------------

    const result =
      kind === 'release'
        ? await db.rpc(
            'delete_unused_merchandise_release',
            {
              p_id: id,
            }
          )
        : await db.rpc(
            'delete_unpaid_store_booking',
            {
              p_kind: kind,
              p_id: id,
            }
          );

    if (result.error) {
      const error = result.error;

      console.error(
        'Store deletion failed:',
        error.code
      );

      if (error.code === 'P0001') {
        return reply(
          {
            error: error.message,
          },
          409
        );
      }

      if (
        ['55P03', '40P01', '40001'].includes(
          error.code
        )
      ) {
        return reply(
          {
            error:
              'Another operation is currently in progress. Please refresh and try again.',
          },
          409
        );
      }

      if (error.code === '23503') {
        return reply(
          {
            error:
              'This record has associated information that prevents safe deletion.',
          },
          409
        );
      }

      return reply(
        {
          error: 'Unable to delete this record.',
        },
        500
      );
    }

    if (kind === 'release') {
      return reply({
        success: true,

        deleted_releases: Number(result.data),

        message:
          'Merchandise release successfully deleted.',
      });
    }

    return reply({
      success: true,

      deleted_orders: Number(result.data),

      message: 'Booking successfully deleted.',
    });
  } catch (error) {
    console.error(
      'Administrative deletion failed:',
      error
    );

    return reply(
      {
        error:
          'Unable to complete the deletion request.',
      },
      500
    );
  }
}