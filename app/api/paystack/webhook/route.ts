import { NextRequest, NextResponse } from 'next/server';
import { createHmac, timingSafeEqual } from 'crypto';
import { verifyAndMarkDonationPaid } from '@/lib/paystack-server';

export const runtime = 'nodejs';

function safeEqualHex(
  expectedHex: string,
  receivedHex: string
) {
  if (
    !/^[0-9a-f]{128}$/i.test(expectedHex) ||
    !/^[0-9a-f]{128}$/i.test(receivedHex)
  ) {
    return false;
  }

  const expected = Buffer.from(expectedHex, 'hex');
  const received = Buffer.from(receivedHex, 'hex');

  return (
    expected.length === received.length &&
    timingSafeEqual(expected, received)
  );
}

function isValidPaystackSignature(
  rawBody: string,
  request: NextRequest
) {
  const webhookSecret = process.env.PAYSTACK_WEBHOOK_SECRET;
  const secretKey = process.env.PAYSTACK_SECRET_KEY;

  // Current Paystack webhook signing-secret format.
  const paystackSignature = request.headers.get('paystack-signature');

  if (paystackSignature && webhookSecret) {
    const parts = paystackSignature.split(',');

    const timestampPart = parts.find((part) =>
      part.trim().startsWith('t=')
    );

    const timestamp = timestampPart?.trim().slice(2);
    const timestampNumber = Number(timestamp);

    if (
      !timestamp ||
      !Number.isFinite(timestampNumber) ||
      Math.abs(Date.now() / 1000 - timestampNumber) > 300
    ) {
      return false;
    }

    const expected = createHmac('sha512', webhookSecret)
      .update(`${timestamp}.${rawBody}`)
      .digest('hex');

    const signatures = parts
      .filter((part) => part.trim().startsWith('v1='))
      .map((part) => {
        const value = part.trim().slice(3);
        return value.split(':').pop() || '';
      });

    return signatures.some((signature) =>
      safeEqualHex(expected, signature)
    );
  }

  // Backward compatibility for Paystack's legacy signature header.
  const legacySignature = request.headers.get(
    'x-paystack-signature'
  );

  if (legacySignature && secretKey) {
    const expected = createHmac('sha512', secretKey)
      .update(rawBody)
      .digest('hex');

    return safeEqualHex(expected, legacySignature);
  }

  return false;
}

export async function POST(request: NextRequest) {
  try {
    // Read the original request body before parsing JSON.
    const rawBody = await request.text();

    if (!isValidPaystackSignature(rawBody, request)) {
      return NextResponse.json(
        {
          error: 'Invalid Paystack webhook signature.',
        },
        { status: 401 }
      );
    }

    const event = JSON.parse(rawBody);

    if (
      event.event === 'charge.success' &&
      event.data?.reference
    ) {
      // Verify directly with Paystack before updating the donation.
      await verifyAndMarkDonationPaid(
        String(event.data.reference)
      );
    }

    return NextResponse.json(
      { received: true },
      { status: 200 }
    );

  } catch (error) {
    console.error('Paystack webhook processing error:', error);

    return NextResponse.json(
      {
        error: 'Webhook processing failed.',
      },
      { status: 500 }
    );
  }
}