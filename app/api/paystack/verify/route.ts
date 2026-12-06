import { NextRequest, NextResponse } from 'next/server';
import { verifyAndMarkDonationPaid } from '@/lib/paystack-server';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    let body: Record<string, unknown> = {};

    try {
      const parsed = await request.json();
      if (parsed && typeof parsed === 'object') {
        body = parsed as Record<string, unknown>;
      }
    } catch {
      return NextResponse.json(
        {
          error: 'Invalid JSON request body.',
        },
        { status: 400 }
      );
    }

    const reference = String(body.reference || '').trim();

    if (!reference) {
      return NextResponse.json(
        {
          error: 'A payment reference is required.',
        },
        { status: 400 }
      );
    }

    const donation = await verifyAndMarkDonationPaid(reference);

    return NextResponse.json({
      success: true,
      donation,
      frequency: donation.frequency,
      planCode: donation.planCode,
    });
  } catch (error) {
    console.error('Paystack verification error:', error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Payment verification failed.',
      },
      { status: 400 }
    );
  }
}