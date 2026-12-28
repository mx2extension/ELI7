'use client';

import {
  useState,
  useEffect,
  useCallback,
  useRef,
  type FormEvent,
} from 'react';

import {
  CreditCard,
  Download,
  CheckCircle2,
  Loader2,
  RefreshCw,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

import type { MLCDesign } from '@/lib/make-love-contagious';

export type MLCDraft = {
  kind: 'digital' | 'shirt';
  accepted: boolean;
  design: MLCDesign;
  shirtColor: string;
  order?: Record<string, unknown>;
};

type Quote = {
  requires_address_review?: boolean;
  kind: string;
  currency: string;
  unit_minor: number;
  base_minor: number;
  shipping_minor: number;
  extra_minor: number;
  amount_minor: number;
};

type Access = {
  reference: string;
  secret: string;
};

type Payment = {
  reference: string;
  kind: 'digital' | 'shirt';
  status: 'pending' | 'paid' | 'missing';
  provider_status?: string;
  amount_minor: number;
  currency: string;
  order_reference?: string | null;
  authorization_url?: string | null;
  design?: MLCDesign | null;
};

const ENDPOINT = '/api/make-love-contagious/checkout';

const STORAGE = 'eli7-mlc-payment-v1';

const USD_ENABLED =
  process.env.NEXT_PUBLIC_MLC_USD_ENABLED === 'true';

const inputClass =
  'w-full border-2 border-black bg-[#F4F1EA] p-3 text-sm outline-none focus:border-[#008066]';

const buttonClass =
  'inline-flex items-center justify-center gap-2 border-2 border-black px-4 py-3 text-sm font-bold disabled:opacity-50';

const greenButton =
  `${buttonClass} bg-[#008066] text-white shadow-[3px_3px_0px_#000000]`;

function money(minor: number, currency: string) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(minor || 0) / 100);
}

function createAccess(): Access {
  const bytes = crypto.getRandomValues(new Uint8Array(32));

  const secret = Array.from(bytes)
    .map(value => value.toString(16).padStart(2, '0'))
    .join('');

  return {
    reference:
      'ELI7-MLC-' +
      crypto.randomUUID()
        .replace(/-/g, '')
        .toUpperCase(),
    secret,
  };
}

function saveAccess(access: Access) {
  localStorage.setItem(
    `${STORAGE}:${access.reference}`,
    JSON.stringify(access)
  );

  localStorage.setItem(
    STORAGE,
    access.reference
  );

  window.dispatchEvent(
    new Event('mlc-payment-saved')
  );
}

function readAccess(reference?: string): Access | null {
  try {
    const ref =
      reference || localStorage.getItem(STORAGE);

    if (!ref) return null;

    const raw = localStorage.getItem(
      `${STORAGE}:${ref}`
    );

    if (!raw) return null;

    const access = JSON.parse(raw);

    if (
      !/^ELI7-MLC-[A-F0-9]{32}$/.test(access.reference) ||
      !/^[a-f0-9]{64}$/.test(access.secret)
    ) {
      return null;
    }

    return access;

  } catch {
    return null;
  }
}

async function api(body: Record<string, unknown>) {
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
    body: JSON.stringify(body),
  });

  if (
    !response.headers.get('content-type')
      ?.includes('application/json')
  ) {
    throw new Error(
      'The payment service is unavailable. Please try again.'
    );
  }

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.error || 'Unable to complete payment.'
    );
  }

  return result;
}

function openPaystack(value: string) {
  const url = new URL(value);

  if (
    url.protocol !== 'https:' ||
    url.hostname !== 'checkout.paystack.com' ||
    url.username ||
    url.password
  ) {
    throw new Error('Invalid payment destination.');
  }

  window.location.assign(url.toString());
}

// ==================================================
// PURCHASE REVIEW
// ==================================================

export function MLCCheckoutDialog({
  draft,
  onClose,
}: {
  draft: MLCDraft;
  onClose: () => void;
}) {
  const digital = draft.kind === 'digital';

  const [currency, setCurrency] = useState(
    digital && USD_ENABLED ? 'USD' : 'NGN'
  );

  const [email, setEmail] = useState(
    String(draft.order?.email || '')
  );

  const [amount, setAmount] = useState(
    digital
      ? USD_ENABLED ? '1' : '1500'
      : '0'
  );

  const [quote, setQuote] = useState<Quote | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    dialogRef.current?.focus();
  }, []);

  function changeCurrency(value: string) {
    setCurrency(value);
    setAmount(value === 'USD' ? '1' : '1500');
    setQuote(null);
    setError('');
  }

  async function submit(event: FormEvent) {
    event.preventDefault();

    if (busy) return;

    setBusy(true);
    setError('');

    const body = {
      ...draft,
      currency,
      email,
      amount,
    };

    try {
      if (!quote) {
        const result = await api({
          ...body,
          action: 'quote',
        });

        setQuote(result.quote);
        return;
      }

      // Resolve a previous purchase attempt before
      // allowing another payment to be started.

      const existing = readAccess();

      if (existing) {
        const result = await api({
          action: 'verify',
          ...existing,
        });

        const previous = result.payment as Payment;

        if (
          previous.status === 'pending' &&
          previous.provider_status !== 'failed'
        ) {
          throw new Error(
            'You have an unresolved purchase. Close this window and use Recover Purchase before paying again.'
          );
        }
      }

      const access = createAccess();

      // Save recovery details before redirecting.
      // If storage is unavailable, do not start payment.

      saveAccess(access);

      const result = await api({
        ...body,
        ...access,
        action: 'start',
        expected_total_minor: quote.amount_minor,
      });

      if (result.payment.status === 'paid') {
        onClose();
        return;
      }

      if (!result.payment.authorization_url) {
        throw new Error(
          'Payment has been saved. Use Recover Purchase.'
        );
      }

      openPaystack(
        result.payment.authorization_url
      );

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to complete payment.'
      );

      setQuote(null);

    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 p-4">

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Campaign payment review"
        tabIndex={-1}
        className="w-full max-w-lg max-h-[90dvh] overflow-y-auto border-2 border-black bg-[#FFFFFE] shadow-[6px_6px_0px_#000000] outline-none"
      >

        <div className="flex items-start justify-between gap-4 border-b-2 border-black p-5">

          <div>
            <h2 className="text-xl font-extrabold text-[#293241]">
              {digital
                ? 'Support & Download'
                : 'Personalised T-shirt Checkout'}
            </h2>

            <p className="mt-1 text-sm text-gray-600">
              {digital
                ? 'Digital artwork only. No physical T-shirt is included.'
                : 'Review your personalised shirt and delivery charges.'}
            </p>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            aria-label="Close checkout"
          >
            <X className="w-5 h-5" />
          </button>

        </div>

        <form
          onSubmit={submit}
          className="p-5 space-y-5"
        >

          <div className="border border-black bg-[#F4F1EA] p-4 space-y-2">

            <p className="font-extrabold text-[#008066] break-words">
              {draft.design.message}
            </p>

            <p className="text-sm break-words">
              {draft.design.invitation}
            </p>

            {digital ? (
              <ul className="list-disc pl-5 text-sm space-y-1">
                <li>Personalised front artwork</li>
                <li>Official back-print QR artwork</li>
                <li>Two 4500 × 5400 PNG files</li>
                <li>Print-ready ZIP package</li>
              </ul>
            ) : (
              <p className="text-sm">
                {String(draft.order?.quantity)} T-shirt(s)
                {' · Size '}
                {String(draft.order?.shirt_size)}
                {' · '}
                {new Intl.DisplayNames(['en'], {
                  type: 'region',
                }).of(String(draft.order?.country))}
              </p>
            )}

          </div>

          {digital && (
            <label className="block space-y-2">

              <span className="text-sm font-bold">
                Email address
              </span>

              <input
                type="email"
                required
                maxLength={200}
                disabled={busy}
                value={email}
                className={inputClass}
                onChange={event => {
                  setEmail(event.target.value);
                  setQuote(null);
                }}
              />

            </label>
          )}

          {digital && USD_ENABLED && (
            <div className="space-y-2">

              <p className="text-sm font-bold">
                Payment currency
              </p>

              <div className="grid grid-cols-2 gap-2">

                {['USD', 'NGN'].map(value => (
                  <button
                    key={value}
                    type="button"
                    disabled={busy}
                    onClick={() => changeCurrency(value)}
                    className={`${buttonClass} ${
                      currency === value
                        ? 'bg-[#008066] text-white'
                        : 'bg-[#F4F1EA]'
                    }`}
                  >
                    {value === 'USD'
                      ? 'USD — $'
                      : 'NGN — ₦'}
                  </button>
                ))}

              </div>

            </div>
          )}

          <div className="space-y-3">

            <label className="block text-sm font-extrabold">

              {digital
                ? 'Your contribution'
                : 'Additional support (optional)'}

            </label>

            <p className="text-xs text-gray-600">
              {digital
                ? `Minimum ${currency === 'USD' ? '$1' : '₦1,500'}. You may contribute more.`
                : 'Your T-shirt and delivery prices are fixed. You may give an additional contribution to support ELI7 Foundation.'}
            </p>

            {digital && (
              <div className="grid grid-cols-3 gap-2">

                {(currency === 'USD'
                  ? ['1', '5', '10']
                  : ['1500', '5000', '10000']
                ).map(value => (
                  <button
                    key={value}
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setAmount(value);
                      setQuote(null);
                    }}
                    className={`${buttonClass} ${
                      amount === value
                        ? 'bg-[#008066] text-white'
                        : 'bg-[#F4F1EA]'
                    }`}
                  >
                    {money(Number(value) * 100, currency)}
                  </button>
                ))}

              </div>
            )}

            <input
              type="number"
              required
              min={digital
                ? currency === 'USD' ? 1 : 1500
                : 0
              }
              step="0.01"
              disabled={busy}
              value={amount}
              className={inputClass}
              onChange={event => {
                setAmount(event.target.value);
                setQuote(null);
              }}
            />

          </div>

          {quote && (
            <div className="border-2 border-black bg-[#F4F1EA] p-4 space-y-3 text-sm">

              <div className="flex justify-between gap-3">

                <span>
                  {digital
                    ? 'Digital artwork'
                    : 'T-shirt subtotal'}
                </span>

                <strong>
                  {money(
                    quote.base_minor,
                    quote.currency
                  )}
                </strong>

              </div>

              {!digital && (
                <div className="flex justify-between gap-3">
                  <span>Delivery</span>
                  <strong>
                    {money(
                      quote.shipping_minor,
                      quote.currency
                    )}
                  </strong>
                </div>
              )}

              <div className="flex justify-between gap-3">

                <span>Additional support</span>

                <strong>
                  {money(
                    quote.extra_minor,
                    quote.currency
                  )}
                </strong>

              </div>

              {quote.requires_address_review && (
                <div className="border border-[#008066] bg-green-50 p-3 text-sm space-y-1">
                  <p className="font-bold text-[#008066]">
                    Delivery Address Confirmation
                  </p>

                  <p>
                    Your delivery charge has been calculated
                    using our destination tariff. You can
                    complete payment now. Our team will
                    contact you to confirm the delivery
                    address and courier availability before
                    dispatch.
                  </p>

                  <p className="text-xs">
                    If delivery is unavailable, ELI7 will
                    arrange a refund.
                  </p>
                </div>
              )}

              <div className="border-t-2 border-black pt-3 flex justify-between gap-3">

                <span className="font-extrabold">
                  Total payment
                </span>

                <strong className="text-xl text-[#008066]">
                  {money(
                    quote.amount_minor,
                    quote.currency
                  )}
                </strong>

              </div>

              {!digital && (
                <p className="text-xs text-gray-600">
                  International customs duties or import taxes,
                  where applicable, are not included.
                </p>
              )}

            </div>
          )}

          {error && (
            <p
              role="alert"
              className="border border-[#C62828] bg-red-50 p-3 text-sm text-[#C62828]"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className={`${greenButton} w-full`}
          >

            {busy ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <CreditCard className="w-5 h-5" />
            )}

            {busy
              ? 'Please wait...'
              : quote
                ? `Pay ${money(quote.amount_minor, quote.currency)}`
                : 'Review Total'}

          </button>

          <p className="text-center text-xs text-gray-500">
            Secure payment through Paystack.
            Return here after completing your payment.
          </p>

        </form>

      </div>

    </div>
  );
}

// ==================================================
// PAYMENT VERIFICATION AND RECOVERY
// ==================================================

export function MLCRecovery({
  onDownload,
}: {
  onDownload: (design: MLCDesign) => Promise<void>;
}) {
  const [access, setAccess] = useState<Access | null>(null);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [busy, setBusy] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState('');
  const [callbackMissing, setCallbackMissing] = useState(false);

  const refresh = useCallback(async (details: Access) => {

    setBusy(true);
    setError('');

    try {
      const result = await api({
        action: 'verify',
        ...details,
      });

      setPayment(result.payment);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to verify purchase.'
      );

    } finally {
      setBusy(false);
    }

  }, []);

  useEffect(() => {

    function load() {
      const url = new URL(window.location.href);

      const callback =
        url.searchParams.get('mlc_payment') === '1';

      const reference =
        url.searchParams.get('reference') ||
        url.searchParams.get('trxref') ||
        undefined;

      const stored = readAccess(
        callback ? reference : undefined
      );

      setAccess(stored);
      setPayment(null);
      setCallbackMissing(callback && !stored);

      if (stored) void refresh(stored);

      if (callback && stored) {
        url.searchParams.delete('mlc_payment');
        url.searchParams.delete('reference');
        url.searchParams.delete('trxref');

        window.history.replaceState(
          {},
          '',
          url.pathname + url.search + url.hash
        );
      }
    }

    load();

    window.addEventListener(
      'mlc-payment-saved',
      load
    );

    return () => {
      window.removeEventListener(
        'mlc-payment-saved',
        load
      );
    };

  }, [refresh]);

  async function resume() {
    if (!access || busy) return;

    setBusy(true);
    setError('');

    try {
      const result = await api({
        action: 'start',
        ...access,
      });

      const current = result.payment as Payment;

      if (current.status === 'paid') {
        setPayment(current);

      } else if (current.authorization_url) {
        openPaystack(current.authorization_url);

      } else {
        throw new Error(
          'Payment could not be resumed. Contact the campaign team with your purchase reference.'
        );
      }

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to resume payment.'
      );

    } finally {
      setBusy(false);
    }
  }

  async function download() {
    if (
      downloading ||
      !access ||
      payment?.status !== 'paid' ||
      payment.kind !== 'digital'
    ) {
      return;
    }

    setDownloading(true);
    setError('');

    try {
      const result = await api({
        action: 'verify',
        ...access,
      });

      const verified = result.payment as Payment;

      if (
        verified.status !== 'paid' ||
        verified.kind !== 'digital' ||
        !verified.design
      ) {
        throw new Error('Purchase is not verified.');
      }

      setPayment(verified);

      await onDownload(verified.design);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to prepare artwork.'
      );

    } finally {
      setDownloading(false);
    }
  }

  if (!access && !callbackMissing) return null;

  return (
    <section className="border-2 border-black bg-[#FFFFFE] shadow-[4px_4px_0px_#000000] p-4 sm:p-6 space-y-4">

      <div className="flex flex-wrap items-center justify-between gap-3">

        <h2 className="text-lg font-extrabold text-[#293241] flex items-center gap-2">

          {payment?.status === 'paid' ? (
            <CheckCircle2 className="w-6 h-6 text-[#008066]" />
          ) : (
            <CreditCard className="w-6 h-6 text-[#008066]" />
          )}

          {payment?.status === 'paid'
            ? 'Payment Confirmed'
            : 'Recover Purchase'}

        </h2>

        {access && (
          <button
            type="button"
            disabled={busy || downloading}
            className={buttonClass}
            onClick={() => void refresh(access)}
          >
            <RefreshCw className={`w-4 h-4 ${
              busy ? 'animate-spin' : ''
            }`} />
            Refresh
          </button>
        )}

      </div>

      {callbackMissing && (
        <p className="text-sm text-[#C62828]">
          Your private purchase details were not found
          in this browser. Contact ELI7 Foundation with
          your Paystack reference for assistance.
        </p>
      )}

      {access && (
        <p className="text-xs break-all">
          Reference: <strong>{access.reference}</strong>
        </p>
      )}

      {payment?.status === 'paid' && (
        <div className="space-y-3">

          <p className="font-extrabold text-xl text-[#008066]">
            {money(
              payment.amount_minor,
              payment.currency
            )}
          </p>

          {payment.kind === 'digital' ? (
            <>
              <p className="text-sm">
                Thank you for supporting ELI7 Foundation.
                Your personalised digital print package
                is ready to download.
              </p>

              <button
                type="button"
                disabled={downloading || busy}
                onClick={download}
                className={greenButton}
              >

                {downloading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Download className="w-5 h-5" />
                )}

                {downloading
                  ? 'Preparing ZIP...'
                  : 'Download Purchased Artwork'}

              </button>
            </>
          ) : (
            <div className="bg-[#F4F1EA] border border-black p-4 space-y-2">

              <p className="font-extrabold">
                Personalised T-shirt order confirmed
              </p>

              <p className="text-sm">
                Order reference:
                {' '}
                <strong>{payment.order_reference}</strong>
              </p>

              <p className="text-sm">
                Our team can now prepare your T-shirt.
              </p>

            </div>
          )}

        </div>
      )}

      {payment?.status === 'pending' && (
        <div className="space-y-3">

          <p className="text-sm">
            Your payment has not yet been confirmed.
            If you have already paid, refresh before trying
            to make another payment.
          </p>

          <button
            type="button"
            disabled={busy}
            onClick={resume}
            className={greenButton}
          >
            Continue Existing Payment
          </button>

        </div>
      )}

      {payment?.status === 'missing' && (
        <p className="text-sm">
          No payment record has been created for this
          reference. You may begin a new purchase.
        </p>
      )}

      {busy && (
        <p className="text-sm flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin" />
          Checking your payment...
        </p>
      )}

      {error && (
        <p className="text-sm text-[#C62828] bg-red-50 border border-[#C62828] p-3">
          {error}
        </p>
      )}

    </section>
  );
}

// ==================================================
// ADMIN PAYMENT REGISTER
// ==================================================

type AdminPayment = {
  reference: string;
  kind: 'digital' | 'shirt';
  email: string;
  currency: string;
  amount_minor: number;
  extra_minor: number;
  shipping_minor: number;
  status: string;
  provider_status: string;
  mode: string;
  order_reference: string | null;
  created_at: string;
};

export function MLCPaymentRegister({
  password,
}: {
  password: string;
}) {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<AdminPayment[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {

    setBusy(true);
    setError('');

    try {
      const response = await fetch(
        `${ENDPOINT}?page=${page}`,
        {
          cache: 'no-store',
          headers: {
            'X-Admin-Password': password,
          },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.error || 'Unable to load payments.'
        );
      }

      setRows(result.payments || []);
      setTotal(Number(result.total) || 0);

    } catch (err) {
      setRows([]);

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load payments.'
      );

    } finally {
      setBusy(false);
    }

  }, [page, password]);

  useEffect(() => {
    if (open) void load();
  }, [open, load]);

  return (
    <section className="border-2 border-black bg-[#F4F1EA] shadow-[4px_4px_0px_#000000] p-4 sm:p-5 space-y-4">

      <div className="flex flex-wrap items-center justify-between gap-3">

        <h2 className="text-xl font-extrabold text-[#293241] flex items-center gap-2">

          <CreditCard className="w-5 h-5 text-[#008066]" />

          Campaign Payments

        </h2>

        <button
          type="button"
          className={buttonClass}
          onClick={() => setOpen(value => !value)}
        >
          {open ? 'Hide Payments' : 'View Payments'}
        </button>

      </div>

      {open && (
        <>

          <div className="flex justify-between items-center">

            <p className="text-sm font-bold">
              {total.toLocaleString()} payment records
            </p>

            <button
              type="button"
              disabled={busy}
              onClick={() => void load()}
              className={buttonClass}
            >
              <RefreshCw className={`w-4 h-4 ${
                busy ? 'animate-spin' : ''
              }`} />
              Refresh
            </button>

          </div>

          {error && (
            <p className="bg-red-50 border border-[#C62828] text-[#C62828] p-3 text-sm">
              {error}
            </p>
          )}

          <div className="overflow-x-auto">

            <table className="w-full min-w-[850px] text-left text-xs">

              <thead className="bg-[#293241] text-white">

                <tr>
                  <th className="p-3">Purchase</th>
                  <th className="p-3">Customer</th>
                  <th className="p-3">Total</th>
                  <th className="p-3">Extra Support</th>
                  <th className="p-3">Payment</th>
                  <th className="p-3">Date</th>
                </tr>

              </thead>

              <tbody>

                {rows.map(row => (
                  <tr
                    key={row.reference}
                    className="border-b border-black/20"
                  >

                    <td className="p-3">

                      <p className="font-bold">
                        {row.kind === 'digital'
                          ? 'Digital artwork'
                          : 'Personalised T-shirt'}
                      </p>

                      <p className="break-all text-[10px] mt-1">
                        {row.reference}
                      </p>

                      {row.order_reference && (
                        <p className="text-[10px]">
                          Order: {row.order_reference}
                        </p>
                      )}

                    </td>

                    <td className="p-3">
                      {row.email}
                    </td>

                    <td className="p-3 font-bold">

                      {money(
                        row.amount_minor,
                        row.currency
                      )}

                    </td>

                    <td className="p-3">

                      {money(
                        row.extra_minor,
                        row.currency
                      )}

                    </td>

                    <td className="p-3">

                      <span className={`border border-black px-2 py-1 font-bold ${
                        row.status === 'paid'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {row.status === 'paid'
                          ? 'Paid'
                          : row.provider_status}
                      </span>

                      {row.mode === 'test' && (
                        <p className="text-red-600 font-bold mt-2">
                          TEST PAYMENT
                        </p>
                      )}

                    </td>

                    <td className="p-3">

                      {new Date(row.created_at)
                        .toLocaleDateString('en-NG')}

                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>

          {!rows.length && !busy && (
            <p className="text-sm text-gray-600">
              No campaign payments found.
            </p>
          )}

          <div className="flex items-center justify-between gap-3">

            <button
              type="button"
              className={buttonClass}
              disabled={page === 1 || busy}
              onClick={() =>
                setPage(value => Math.max(1, value - 1))
              }
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </button>

            <span className="text-xs font-bold">
              Page {page} of {Math.max(1, Math.ceil(total / 20))}
            </span>

            <button
              type="button"
              className={buttonClass}
              disabled={page * 20 >= total || busy}
              onClick={() => setPage(value => value + 1)}
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>

          </div>

        </>
      )}

    </section>
  );
}