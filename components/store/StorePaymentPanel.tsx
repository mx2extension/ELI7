'use client';

import { useEffect, useRef, useState } from 'react';

import {
  CreditCard,
  Truck,
  RefreshCw,
  CheckCircle2,
  ShieldCheck,
  Loader2,
  Copy,
  Download,
  Clock,
  AlertCircle,
} from 'lucide-react';

const CHECKOUT_KEY = 'eli7-store-checkout-v1';

export type CheckoutCredentials = {
  reference: string;
  secret: string;
  email?: string;
};

type Quote = {
  id: string;
  version: number;
  subtotal_minor: number;
  shipping_minor: number;
  total_minor: number;
  currency: 'NGN';
  dispatch_label: string;
  courier: string;
  delivery_estimate: string;
  duties: 'not_applicable' | 'included' | 'not_included';
  customer_note: string;
  status: 'quoted' | 'payment_pending' | 'paid' | 'review';
  expires_at: string;
  paid_reference: string | null;
  paid_at: string | null;
};

type Payment = {
  status: string;
  can_resume: boolean;
};

interface Props {
  reference: string;
  secret: string;
  initialEmail?: string;
  cancelled?: boolean;
  showCredentials?: boolean;
}

const money = (minor: number) =>
  new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
  }).format(Number(minor) / 100);

const primaryButton =
  'inline-flex items-center justify-center gap-2 px-4 py-3 border-2 border-black bg-[#008066] text-white font-bold text-sm shadow-[3px_3px_0px_#000000] hover:bg-[#293241] disabled:opacity-50';

const secondaryButton =
  'inline-flex items-center justify-center gap-2 px-4 py-3 border-2 border-black bg-white font-bold text-xs hover:bg-[#F4F1EA]';

function validCredentials(value: CheckoutCredentials) {
  return (
    /^ELI7-(?:CART-)?[A-F0-9]{16}$/.test(value.reference) &&
    /^[a-f0-9]{32}$/.test(value.secret)
  );
}

// --------------------------------------------------
// REMEMBER CHECKOUT IN CURRENT BROWSER SESSION
// --------------------------------------------------

export function rememberStoreCheckout(
  credentials: CheckoutCredentials
) {
  try {
    const normalized = {
      reference: credentials.reference.trim().toUpperCase(),
      secret: credentials.secret.trim().toLowerCase(),
      email: credentials.email || '',
    };

    if (!validCredentials(normalized)) return false;

    sessionStorage.setItem(
      CHECKOUT_KEY,
      JSON.stringify(normalized)
    );

    return true;

  } catch {
    return false;
  }
}

export function readStoreCheckout(): CheckoutCredentials | null {
  try {
    const raw = sessionStorage.getItem(CHECKOUT_KEY);

    if (!raw) return null;

    const saved = JSON.parse(raw);

    if (
      !saved ||
      typeof saved.reference !== 'string' ||
      typeof saved.secret !== 'string' ||
      !validCredentials(saved)
    ) {
      return null;
    }

    return {
      reference: saved.reference,
      secret: saved.secret,
      email: typeof saved.email === 'string'
        ? saved.email
        : '',
    };

  } catch {
    return null;
  }
}

// --------------------------------------------------
// SAFE API RESPONSE PARSING
// --------------------------------------------------

export async function readStoreJson(response: Response) {
  try {
    return await response.json();

  } catch {
    throw new Error(
      `The store API returned an unexpected response (${response.status}). Please try again or contact the store.`
    );
  }
}

// --------------------------------------------------
// PAYMENT COMPONENT
// --------------------------------------------------

export default function StorePaymentPanel({
  reference,
  secret,
  initialEmail = '',
  cancelled = false,
  showCredentials = false,
}: Props) {

  const [quote, setQuote] = useState<Quote | null>(null);
  const [payment, setPayment] = useState<Payment | null>(null);

  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState('');

  const [email, setEmail] = useState(initialEmail);
  const [accepted, setAccepted] = useState(false);
  const [copied, setCopied] = useState(false);

  const paymentLock = useRef(false);

  async function request(
    action: string,
    extra: Record<string, unknown> = {},
    signal?: AbortSignal
  ) {
    const response = await fetch('/api/store/payment', {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
      },

      cache: 'no-store',
      signal,

      body: JSON.stringify({
        action,
        tracking_reference: reference,
        tracking_secret: secret,
        ...extra,
      }),
    });

    const result = await readStoreJson(response);

    if (!response.ok || !result.success) {
      throw new Error(
        result.error || 'Unable to retrieve payment details.'
      );
    }

    return result;
  }

  async function load(
    action = 'status',
    signal?: AbortSignal
  ) {
    setBusy(true);
    setError('');

    try {
      const data = await request(action, {}, signal);

      if (signal?.aborted) return;

      setQuote(data.quote);
      setPayment(data.payment);
      setError(data.warning || '');
      setLoaded(true);
      setAccepted(false);

    } catch (err) {
      if (!signal?.aborted) {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load payment details.'
        );
      }

    } finally {
      if (!signal?.aborted) setBusy(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();

    setLoaded(false);
    setQuote(null);
    setPayment(null);
    setEmail(initialEmail);

    void load('status', controller.signal);

    return () => controller.abort();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reference, secret, initialEmail]);

  // --------------------------------------------------
  // OPEN PAYSTACK
  // --------------------------------------------------

  async function pay() {
    if (
      !quote ||
      paymentLock.current ||
      busy ||
      cancelled ||
      !accepted
    ) return;

    const remembered = rememberStoreCheckout({
      reference,
      secret,
      email,
    });

    if (
      !remembered &&
      !window.confirm(
        'Your browser cannot save this checkout session. Have you saved your tracking reference and private code?'
      )
    ) {
      return;
    }

    paymentLock.current = true;

    setPaying(true);
    setError('');

    try {
      const result = await request('initialize', {
        email: email.trim(),
        quote_version: quote.version,
      });

      const url = new URL(result.authorization_url);

      if (
        url.protocol !== 'https:' ||
        url.hostname !== 'checkout.paystack.com' ||
        url.username ||
        url.password
      ) {
        throw new Error('Invalid payment destination.');
      }

      window.location.assign(url.toString());

    } catch (err) {
      await load('status');

      setError(
        err instanceof Error
          ? err.message
          : 'Payment could not be started.'
      );

    } finally {
      paymentLock.current = false;
      setPaying(false);
    }
  }

  function trackingText() {
    return [
      'ELI7 Foundation Support Store',
      `Tracking reference: ${reference}`,
      `Private tracking code: ${secret}`,
      `Payment status: ${quote?.status || 'Awaiting quotation'}`,
      `Track: ${window.location.origin}/store/track`,
      'Keep your private tracking code safe.',
      'These tracking details are not proof of payment.',
    ].join('\n');
  }

  async function copyDetails() {
    try {
      await navigator.clipboard.writeText(trackingText());
      setCopied(true);

      window.setTimeout(() => setCopied(false), 2000);

    } catch {
      setError('Unable to copy. Download your tracking details instead.');
    }
  }

  function downloadDetails() {
    const url = URL.createObjectURL(
      new Blob([trackingText()], {
        type: 'text/plain;charset=utf-8',
      })
    );

    const anchor = document.createElement('a');

    anchor.href = url;
    anchor.download = `${reference}-tracking.txt`;
    anchor.click();

    window.setTimeout(
      () => URL.revokeObjectURL(url),
      1000
    );
  }

  const expired =
    quote && Date.parse(quote.expires_at) <= Date.now();

  const payable =
    quote &&
    !cancelled &&
    (
      (quote.status === 'quoted' && !expired) ||
      (
        quote.status === 'payment_pending' &&
        payment?.can_resume
      )
    );

  return (
    <section className="border-2 border-black bg-[#F4F1EA] shadow-[4px_4px_0px_#000000] p-4 sm:p-6 space-y-5 text-[#293241]">

      <div className="flex flex-wrap items-center justify-between gap-3">

        <h2 className="text-xl font-extrabold flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-[#008066]" />
          Shipping & Payment
        </h2>

        <button
          type="button"
          disabled={busy || paying}
          onClick={() => void load('refresh')}
          className="inline-flex items-center gap-2 border border-black bg-white px-3 py-2 text-xs font-bold disabled:opacity-50"
        >
          <RefreshCw
            className={`w-4 h-4 ${busy ? 'animate-spin' : ''}`}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="flex gap-2 text-sm text-[#C62828] bg-red-50 border border-[#C62828] p-3"
        >
          <AlertCircle className="w-5 h-5 shrink-0" />
          {error}
        </div>
      )}

      {!loaded ? (
        <div className="flex items-center gap-3 py-5 text-sm">
          {busy && <Loader2 className="w-5 h-5 animate-spin" />}

          {busy
            ? 'Preparing your checkout...'
            : 'Unable to load checkout. Refresh to try again.'}
        </div>

      ) : !quote ? (
        <div className="border-2 border-black bg-white p-4">

          <h3 className="font-extrabold flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#008066]" />
            Awaiting Shipping Quotation
          </h3>

          <p className="text-sm text-gray-600 mt-2 leading-relaxed">
            Your merchandise has been requested, but you have
            not been charged. Our team will confirm delivery
            availability and shipping costs for your destination.
            Return here using your tracking details to pay.
          </p>

        </div>

      ) : (
        <>
          <div className="bg-white border-2 border-black p-4 space-y-4">

            <div className="flex items-start gap-3">

              <Truck className="w-6 h-6 text-[#008066] shrink-0" />

              <div>
                <p className="font-bold text-sm">
                  {quote.courier}
                </p>

                <p className="text-xs text-gray-600 mt-1">
                  Dispatch: {quote.dispatch_label}
                </p>

                {quote.delivery_estimate && (
                  <p className="text-xs text-gray-600 mt-1">
                    Estimated delivery: {quote.delivery_estimate}
                  </p>
                )}
              </div>
            </div>

            <div className="border-t border-black/20 pt-4 space-y-3 text-sm">

              <div className="flex justify-between gap-3">
                <span>Merchandise subtotal</span>
                <strong>{money(quote.subtotal_minor)}</strong>
              </div>

              <div className="flex justify-between gap-3">
                <span>Shipping fee</span>

                <strong>
                  {money(quote.shipping_minor)}
                </strong>
              </div>

              <div className="flex justify-between gap-3 border-t-2 border-black pt-4 text-lg font-extrabold">

                <span>Total ({quote.currency})</span>

                <span className="text-[#008066]">
                  {money(quote.total_minor)}
                </span>

              </div>

            </div>

            <p className="text-xs text-gray-600">

              {quote.duties === 'included'
                ? 'Customs duties and import taxes are included.'
                : quote.duties === 'not_included'
                  ? 'Customs duties, import taxes and clearance charges are not included. Additional fees may be charged by the courier or customs.'
                  : 'Customs duties are not applicable to this quotation.'}

            </p>

            {quote.customer_note && (
              <p className="text-sm whitespace-pre-wrap">
                {quote.customer_note}
              </p>
            )}

            {quote.status === 'quoted' && (
              <p className="text-xs text-gray-500">
                Quotation valid until{' '}
                {new Date(quote.expires_at).toLocaleString()}.
              </p>
            )}

          </div>

          {quote.status === 'paid' ? (

            <div className="bg-green-50 border-2 border-[#008066] p-5 space-y-3">

              <h3 className="flex items-center gap-2 text-[#008066] text-lg font-extrabold">
                <CheckCircle2 className="w-6 h-6" />
                Payment Successful
              </h3>

              <p className="text-sm">
                Your payment has been verified. Thank you for
                supporting ELI7 Foundation.
              </p>

              <p className="text-xs break-all">
                Payment reference: {quote.paid_reference}
              </p>

              {quote.paid_at && (
                <p className="text-xs">
                  Verified: {new Date(quote.paid_at).toLocaleString()}
                </p>
              )}

            </div>

          ) : cancelled ? (

            <p className="text-sm text-[#C62828] font-bold">
              This booking contains cancelled merchandise
              and cannot be paid online.
            </p>

          ) : quote.status === 'review' ? (

            <p className="border border-[#C62828] p-3 text-sm text-[#C62828]">
              This payment requires review. Contact the store
              before attempting another payment.
            </p>

          ) : quote.status === 'quoted' && expired ? (

            <p className="font-bold text-sm">
              Your quotation has expired. Contact the store
              for an updated shipping cost.
            </p>

          ) : quote.status === 'payment_pending' && !payment?.can_resume ? (

            <p className="text-sm">
              Payment is being prepared or verified.
              Refresh your status before trying again.
            </p>

          ) : null}

          {payable && (

            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                void pay();
              }}
            >

              <label className="block font-bold text-sm">

                Email for payment receipt

                <input
                  type="email"
                  required
                  maxLength={254}
                  autoComplete="email"
                  value={email}
                  disabled={paying || busy}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-2 w-full border-2 border-black bg-white p-3 text-sm outline-none focus:border-[#008066]"
                  placeholder="you@example.com"
                />

              </label>

              <label className="flex items-start gap-2 text-xs">

                <input
                  type="checkbox"
                  required
                  checked={accepted}
                  disabled={paying || busy}
                  onChange={(e) => setAccepted(e.target.checked)}
                  className="mt-0.5 accent-[#008066]"
                />

                <span>
                  I accept the total amount and shipping quotation,
                  including the stated customs information.
                </span>

              </label>

              <button
                type="submit"
                disabled={busy || paying || !accepted}
                className={primaryButton + ' w-full'}
              >

                {paying ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <CreditCard className="w-5 h-5" />
                )}

                {paying
                  ? 'Opening Paystack...'
                  : quote.status === 'payment_pending'
                    ? 'Resume Paystack Payment'
                    : `Pay ${money(quote.total_minor)} with Paystack`}

              </button>

              <p className="flex items-start gap-2 text-xs text-gray-600">
                <ShieldCheck className="w-4 h-4 text-[#008066] shrink-0" />
                Secure payment in NGN. International card providers
                may apply currency conversion charges.
              </p>

            </form>

          )}

        </>
      )}

      {showCredentials && (

        <div className="border-t-2 border-black pt-4 space-y-3">

          <h3 className="font-extrabold text-sm">
            Your Order Tracking Details
          </h3>

          <div className="bg-white border border-black p-3">

            <p className="text-xs text-gray-600">
              Tracking reference
            </p>

            <p className="font-mono font-bold text-sm break-all select-all">
              {reference}
            </p>

          </div>

          <div className="bg-white border border-black p-3">

            <p className="text-xs text-gray-600">
              Private tracking code — keep safe
            </p>

            <p className="font-mono font-bold text-sm break-all select-all">
              {secret}
            </p>

          </div>

          <div className="grid grid-cols-2 gap-3">

            <button
              type="button"
              onClick={copyDetails}
              className={secondaryButton}
            >
              <Copy className="w-4 h-4" />
              {copied ? 'Copied' : 'Copy Details'}
            </button>

            <button
              type="button"
              onClick={downloadDetails}
              className={secondaryButton}
            >
              <Download className="w-4 h-4" />
              Save Details
            </button>

          </div>

        </div>

      )}

    </section>
  );
}