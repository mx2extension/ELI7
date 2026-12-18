import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const paystackSecretKey = process.env.PAYSTACK_SECRET_KEY;

if (!supabaseUrl) {
  throw new Error(
    'Missing NEXT_PUBLIC_SUPABASE_URL environment variable.'
  );
}

if (!serviceRoleKey) {
  throw new Error(
    'Missing SUPABASE_SERVICE_ROLE_KEY environment variable.'
  );
}

if (!paystackSecretKey) {
  throw new Error(
    'Missing PAYSTACK_SECRET_KEY environment variable.'
  );
}

export const supabaseAdmin = createClient(
  supabaseUrl,
  serviceRoleKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

export async function verifyAndMarkDonationPaid(
  reference: string
) {
  const { data: donation, error: donationError } =
    await supabaseAdmin
      .from('donations')
      .select(
        'id, donor_name, email, phone, amount, currency, purpose, payment_status, payment_reference'
      )
      .eq('payment_reference', reference)
      .maybeSingle();

  if (donationError) {
    throw new Error(
      `Could not retrieve donation: ${donationError.message}`
    );
  }

  if (!donation) {
    throw new Error(
      'No donation record was found for this payment reference.'
    );
  }

  const verifyResponse = await fetch(
    `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${paystackSecretKey}`,
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
    }
  );

  const verification = await verifyResponse.json();

  if (
    !verifyResponse.ok ||
    !verification.status ||
    !verification.data
  ) {
    throw new Error(
      verification.message ||
        'Paystack could not verify this transaction.'
    );
  }

  const transaction = verification.data;

  const expectedAmount = Math.round(
    Number(donation.amount) * 100
  );

  const actualAmount = Number(transaction.amount);

  const isValid =
    transaction.status === 'success' &&
    transaction.reference === reference &&
    transaction.currency === donation.currency &&
    actualAmount === expectedAmount &&
    String(transaction.customer?.email || '').toLowerCase() ===
      String(donation.email).toLowerCase();

  if (!isValid) {
    throw new Error(
      'The payment could not be confirmed. The transaction details did not match the donation.'
    );
  }

  const metadata =
    transaction.metadata &&
    typeof transaction.metadata === 'object'
      ? (transaction.metadata as Record<string, unknown>)
      : {};

  const frequency =
    typeof metadata.frequency === 'string' &&
    metadata.frequency.trim()
      ? metadata.frequency.trim()
      : 'one_time';

  const planCode =
    typeof metadata.plan_code === 'string' &&
    metadata.plan_code.trim()
      ? metadata.plan_code.trim()
      : null;

  const { error: updateError } = await supabaseAdmin
    .from('donations')
    .update({
      payment_status: 'successful',
      transaction_id: String(transaction.id),
      payment_reference: reference,
    })
    .eq('id', donation.id);

  if (updateError) {
    throw new Error(
      `Payment was verified but the donation update failed: ${updateError.message}`
    );
  }

  return {
    id: donation.id,
    donorName: donation.donor_name,
    amount: Number(donation.amount),
    currency: donation.currency,
    purpose: donation.purpose,
    frequency,
    planCode,
    transactionId: String(transaction.id),
    reference,
    completedAt:
      transaction.paid_at ||
      transaction.paidAt ||
      new Date().toISOString(),
  };
}