import { NextRequest, NextResponse } from 'next/server';

import { getSiteUrl } from '@/lib/store-server';

import {
  STORE_PAYMENT_REFERENCE,
  verifyAndMarkStorePayment,
} from '@/lib/store-payment-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {

  const reference =
    request.nextUrl.searchParams.get('reference') ||
    request.nextUrl.searchParams.get('trxref') ||
    '';

  let notice = 'pending';

  if (STORE_PAYMENT_REFERENCE.test(reference)) {
    try {
      const status =
        await verifyAndMarkStorePayment(reference);

      if (status === 'paid') {
        notice = 'verified';
      } else if (status === 'review') {
        notice = 'review';
      } else if (status === 'failed') {
        notice = 'failed';
      }

    } catch (error) {
      console.error('Store payment verification failed.');
    }
  }

  const destination = new URL(
    '/store/checkout',
    getSiteUrl()
  );

  destination.searchParams.set('payment', notice);

  return NextResponse.redirect(destination, 303);
}