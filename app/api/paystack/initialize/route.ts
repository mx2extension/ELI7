import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { supabaseAdmin } from '@/lib/paystack-server';

export const runtime = 'nodejs';

const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;

const MIN_NGN_AMOUNT = 500;

const ALLOWED_FREQUENCIES = [
  'one_time',
  'daily',
  'weekly',
  'monthly',
  'bi_annually',
  'annually',
] as const;

type BillingFrequency = (typeof ALLOWED_FREQUENCIES)[number];

const PAYSTACK_INTERVAL_MAP: Record<
  Exclude<BillingFrequency, 'one_time'>,
  string
> = {
  daily: 'daily',
  weekly: 'weekly',
  monthly: 'monthly',
  bi_annually: 'biannually',
  annually: 'annually',
};

async function createDynamicPaystackPlan(params: {
  amountInKobo: number;
  frequency: Exclude<BillingFrequency, 'one_time'>;
  purpose: string;
}): Promise<string> {
  const interval = PAYSTACK_INTERVAL_MAP[params.frequency];
  const nairaAmount = (params.amountInKobo / 100).toLocaleString();

  const planResponse = await fetch('https://api.paystack.co/plan', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: `ELI7 ${interval.toUpperCase()} - ₦${nairaAmount}`,
      description: `Recurring (${interval}) donation: ${params.purpose}`,
      amount: params.amountInKobo,
      interval,
      currency: 'NGN',
    }),
    cache: 'no-store',
  });

  const planText = await planResponse.text();
  let planResult: any = null;

  if (planText.trim()) {
    try {
      planResult = JSON.parse(planText);
    } catch {
      console.error('Invalid JSON from Paystack plan creation:', planText);
    }
  }

  if (
    !planResponse.ok ||
    !planResult?.status ||
    !planResult?.data?.plan_code
  ) {
    console.error('Paystack dynamic plan creation failed:', {
      httpStatus: planResponse.status,
      response: planText,
    });
    throw new Error(
      planResult?.message ||
        'Unable to set up recurring donation plan with Paystack.'
    );
  }

  return planResult.data.plan_code;
}

export async function POST(request: NextRequest) {
  let donationId: string | null = null;

  try {
    // 1. Check Paystack configuration
    if (!PAYSTACK_SECRET_KEY) {
      return NextResponse.json(
        { error: 'Paystack is not configured on the server.' },
        { status: 500 }
      );
    }

    // 2. Read incoming donation information
    const body = await request.json();

    const donorName = String(body.donorName || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const phone = String(body.phone || '').trim();
    const purpose = String(
      body.purpose || 'General Foundation Support'
    ).trim();

    const currency = String(body.currency || 'NGN').toUpperCase();
    const amount = Number(body.amount);

    const rawFrequency = String(body.frequency || 'one_time')
      .trim()
      .toLowerCase()
      .replace(/[\s-]+/g, '_');

    const frequency: BillingFrequency = (
      ALLOWED_FREQUENCIES as readonly string[]
    ).includes(rawFrequency)
      ? (rawFrequency as BillingFrequency)
      : 'one_time';

    // 3. Validate required information
    if (!donorName || !email || !Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        {
          error:
            'Please provide a name, valid email address, and valid amount.',
        },
        { status: 400 }
      );
    }

    // 4. Validate email
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: 'Please provide a valid email address.' },
        { status: 400 }
      );
    }

    // 5. Validate currency (NGN only until international approval)
    if (currency !== 'NGN') {
      return NextResponse.json(
        { error: 'Paystack checkout currently supports NGN donations only.' },
        { status: 400 }
      );
    }

    // 6. Validate minimum donation
    if (amount < MIN_NGN_AMOUNT) {
      return NextResponse.json(
        {
          error: `The minimum Paystack donation is ₦${MIN_NGN_AMOUNT.toLocaleString()}.`,
        },
        { status: 400 }
      );
    }

    // 7. Convert amount to kobo
    const amountInSubunit = Math.round(amount * 100);

    if (!Number.isSafeInteger(amountInSubunit)) {
      return NextResponse.json(
        { error: 'The donation amount is too large or invalid.' },
        { status: 400 }
      );
    }

    // 8. Generate unique payment reference
    const reference = `eli7-${randomUUID()}`;

    // 9. Create pending donation record in Supabase
    const { data: donation, error: insertError } = await supabaseAdmin
      .from('donations')
      .insert({
        donor_name: donorName,
        email,
        phone: phone || null,
        amount,
        currency,
        purpose,
        payment_status: 'pending',
        payment_reference: reference,
      })
      .select('id')
      .single();

    if (insertError || !donation) {
      throw new Error(
        insertError?.message || 'Could not create donation record.'
      );
    }

    donationId = donation.id;

    // 10. Create a dynamic Paystack Plan if this is a recurring donation
    let planCode: string | undefined;
    if (frequency !== 'one_time') {
      planCode = await createDynamicPaystackPlan({
        amountInKobo: amountInSubunit,
        frequency,
        purpose,
      });
    }

    // 11. Determine website callback URL
    const siteUrl = (
      process.env.NEXT_PUBLIC_SITE_URL || request.nextUrl.origin
    ).replace(/\/$/, '');

    const paystackPayload: Record<string, unknown> = {
      email,
      amount: amountInSubunit,
      currency,
      reference,
      callback_url: `${siteUrl}/donate/verify`,
      metadata: {
        donation_id: donation.id,
        donor_name: donorName,
        purpose,
        frequency,
        plan_code: planCode || null,
        custom_fields: [
          {
            display_name: 'Donation purpose',
            variable_name: 'donation_purpose',
            value: purpose,
          },
          {
            display_name: 'Giving frequency',
            variable_name: 'giving_frequency',
            value: frequency,
          },
        ],
      },
    };

    if (planCode) {
      paystackPayload.plan = planCode;
    }

    // 12. Initialize transaction with Paystack
    const paystackResponse = await fetch(
      'https://api.paystack.co/transaction/initialize',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(paystackPayload),
        cache: 'no-store',
      }
    );

    const paystackResponseText = await paystackResponse.text();
    let paystackResult: any = null;

    if (paystackResponseText.trim()) {
      try {
        paystackResult = JSON.parse(paystackResponseText);
      } catch {
        console.error(
          'Paystack returned an invalid JSON response:',
          paystackResponseText
        );
      }
    }

    // 13. Validate Paystack response
    if (
      !paystackResponse.ok ||
      !paystackResult?.status ||
      !paystackResult?.data?.authorization_url
    ) {
      console.error('Paystack initialization failed:', {
        httpStatus: paystackResponse.status,
        response: paystackResponseText,
      });

      await supabaseAdmin
        .from('donations')
        .update({ payment_status: 'failed' })
        .eq('id', donation.id);

      let errorMessage = 'Paystack could not initialize the payment.';

      if (!paystackResponseText.trim()) {
        errorMessage = `Paystack returned an empty response (HTTP ${paystackResponse.status}).`;
      } else if (!paystackResult) {
        errorMessage = `Paystack returned an invalid response (HTTP ${paystackResponse.status}).`;
      } else if (
        paystackResponse.status >= 500 ||
        paystackResult.message === 'An error occurred'
      ) {
        errorMessage =
          'Paystack is temporarily experiencing a server issue. Please try again in a few moments or use Bank Transfer.';
      } else if (paystackResult.message) {
        errorMessage = paystackResult.message;
      }

      throw new Error(errorMessage);
    }

    // 14. Return secure checkout URL
    return NextResponse.json({
      authorization_url: paystackResult.data.authorization_url,
      reference,
      frequency,
      plan_code: planCode || null,
    });
  } catch (error) {
    console.error('Paystack initialization error:', error);

    if (donationId) {
      try {
        await supabaseAdmin
          .from('donations')
          .update({ payment_status: 'failed' })
          .eq('id', donationId);
      } catch (updateError) {
        console.error('Could not update failed donation:', updateError);
      }
    }

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Unable to initialize Paystack payment.',
      },
      { status: 500 }
    );
  }
}