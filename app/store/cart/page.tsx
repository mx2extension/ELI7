'use client';

import { useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import Image from 'next/image';

import {
  ArrowLeft,
  ShoppingBag,
  Minus,
  Plus,
  Trash2,
  PackageSearch,
  Loader2,
  AlertCircle,
  CreditCard,
} from 'lucide-react';

import {
  useStoreCart,
  updateCartQuantity,
  removeCartLine,
  removeBookedItems,
} from '@/components/store/StoreCart';

import DeliveryAddressFields, {
  EMPTY_ADDRESS,
  formatDeliveryAddress,
} from '@/components/store/DeliveryAddressFields';

import StorePaymentPanel, {
  rememberStoreCheckout,
  readStoreJson,
  type CheckoutCredentials,
} from '@/components/store/StorePaymentPanel';

const PENDING_KEY = 'eli7-store-cart-pending-v1';

const money = (value: number) =>
  '₦' + Number(value).toLocaleString('en-NG', {
    maximumFractionDigits: 2,
  });

const inputClass =
  'w-full border-2 border-black bg-white px-3 py-2.5 text-sm text-[#293241] outline-none focus:ring-2 focus:ring-[#008066] disabled:opacity-50';

type Pending = {
  fingerprint: string;
  request_id: string;
  tracking_secret: string;
};

async function fingerprint(value: string) {
  const bytes = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(value)
  );

  return Array.from(
    new Uint8Array(bytes),
    (byte) => byte.toString(16).padStart(2, '0')
  ).join('');
}

function readPending(): Pending | null {
  try {
    const raw = sessionStorage.getItem(PENDING_KEY);

    return raw ? JSON.parse(raw) as Pending : null;

  } catch {
    return null;
  }
}

function savePending(pending: Pending | null) {
  try {
    if (pending) {
      sessionStorage.setItem(
        PENDING_KEY,
        JSON.stringify(pending)
      );
    } else {
      sessionStorage.removeItem(PENDING_KEY);
    }
  } catch {
    // The in-memory ref supports retries during this visit.
  }
}

// --------------------------------------------------
// CART PAGE
// --------------------------------------------------

export default function CartPage() {

  const {
    lines,
    count,
    estimatedSubtotal,
  } = useStoreCart();

  const [contact, setContact] = useState({
    full_name: '',
    phone_number: '',
    email: '',
  });

  const [address, setAddress] = useState(EMPTY_ADDRESS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [checkout, setCheckout] =
    useState<CheckoutCredentials | null>(null);

  const submitting = useRef(false);
  const pending = useRef<Pending | null>(null);

  // --------------------------------------------------
  // CONTINUE TO PAYMENT
  // --------------------------------------------------

  async function continueCheckout(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (submitting.current || !lines.length || checkout) {
      return;
    }

    submitting.current = true;

    setLoading(true);
    setError('');

    const booked = lines.map((line) => ({
      key: line.key,
      quantity: line.quantity,
    }));

    try {
      const payload = {
        full_name: contact.full_name.trim(),
        phone_number: contact.phone_number.trim(),
        email: contact.email.trim(),

        delivery_address:
          formatDeliveryAddress(address),

        items: lines.map((line) => ({
          product_id: line.product_id.toLowerCase(),
          size: line.size.trim(),
          color: line.color.trim(),
          quantity: line.quantity,

        })).sort((a, b) => {

          const first = JSON.stringify([
            a.product_id,
            a.size,
            a.color,
          ]);

          const second = JSON.stringify([
            b.product_id,
            b.size,
            b.color,
          ]);

          return first < second
            ? -1
            : first > second
              ? 1
              : 0;
        }),
      };

      const hash = await fingerprint(
        JSON.stringify(payload)
      );

      let credentials =
        pending.current || readPending();

      if (
        !credentials ||
        credentials.fingerprint !== hash ||
        !/^[0-9a-f-]{36}$/i.test(credentials.request_id) ||
        !/^[a-f0-9]{32}$/.test(credentials.tracking_secret)
      ) {

        const random = crypto.getRandomValues(
          new Uint8Array(16)
        );

        credentials = {
          fingerprint: hash,

          request_id: crypto.randomUUID(),

          tracking_secret:
            Array.from(
              random,
              (byte) => byte.toString(16).padStart(2, '0')
            ).join(''),
        };
      }

      pending.current = credentials;
      savePending(credentials);

      const response = await fetch('/api/store/cart-orders', {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json',
        },

        cache: 'no-store',

        body: JSON.stringify({
          ...payload,

          request_id: credentials.request_id,

          tracking_secret: credentials.tracking_secret,
        }),
      });

      const data = await readStoreJson(response);

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || 'Unable to prepare your checkout.'
        );
      }

      if (
        !/^ELI7-CART-[A-F0-9]{16}$/.test(data.tracking_reference) ||
        data.tracking_secret !== credentials.tracking_secret ||
        !Number.isFinite(Number(data.total_price)) ||
        !Number.isInteger(Number(data.quantity))
      ) {
        throw new Error(
          'Checkout could not be confirmed. Retry using the same details.'
        );
      }

      const currentCheckout: CheckoutCredentials = {
        reference: data.tracking_reference,
        secret: data.tracking_secret,
        email: contact.email.trim(),
      };

      setCheckout(currentCheckout);

      const remembered = rememberStoreCheckout(
        currentCheckout
      );

      removeBookedItems(booked);

      pending.current = null;
      savePending(null);

      if (remembered) {
        window.location.assign('/store/checkout');
      } else {
        window.scrollTo({
          top: 0,
          behavior: 'smooth',
        });
      }

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to prepare your checkout.'
      );

    } finally {
      submitting.current = false;
      setLoading(false);
    }
  }

  return (
    <main className="max-w-6xl mx-auto px-4 py-8 md:py-10 pb-20 text-[#293241]">

      {/* NAVIGATION */}

      <div className="flex flex-wrap justify-between items-center gap-3 mb-7">

        <Link
          href="/store"
          className="inline-flex items-center gap-2 font-bold text-sm hover:text-[#008066]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Store
        </Link>

        <Link
          href="/store/track"
          className="inline-flex items-center gap-2 font-bold text-sm text-[#008066] hover:underline"
        >
          <PackageSearch className="w-4 h-4" />
          Track an Order
        </Link>

      </div>

      <h1 className="text-3xl md:text-4xl font-extrabold mb-2">

        {checkout ? 'Complete Your Payment' : 'Your Cart'}

      </h1>

      {!checkout && (
        <p className="text-sm text-gray-600 mb-7">
          {count} {count === 1 ? 'item' : 'items'} selected
        </p>
      )}

      {/* FALLBACK PAYMENT VIEW */}

      {checkout ? (

        <div className="max-w-2xl mt-6">

          <StorePaymentPanel
            reference={checkout.reference}
            secret={checkout.secret}
            initialEmail={checkout.email}
            showCredentials
          />

          <div className="flex flex-wrap gap-4 mt-6">

            <Link
              href="/store/track"
              className="font-bold text-sm text-[#008066] hover:underline"
            >
              Track Your Order
            </Link>

            <Link
              href="/store"
              className="font-bold text-sm hover:underline"
            >
              Continue Shopping
            </Link>

            {count > 0 && (

              <button
                type="button"
                onClick={() => {
                  if (window.confirm('Have you saved your tracking details?')) {
                    setCheckout(null);
                  }
                }}
                className="font-bold text-sm underline"
              >
                View Remaining Cart Items
              </button>

            )}

          </div>

        </div>

      ) : !lines.length ? (

        /* EMPTY CART */

        <section className="text-center border-2 border-black bg-[#F4F1EA] shadow-[4px_4px_0px_#000000] px-5 py-12">

          <ShoppingBag className="w-10 h-10 mx-auto text-[#008066] mb-4" />

          <h2 className="text-xl font-extrabold">
            Your cart is empty
          </h2>

          <p className="text-sm text-gray-600 mt-2 mb-5">
            Explore the store and add the merchandise you love.
          </p>

          <div className="flex flex-wrap justify-center gap-3">

            <Link
              href="/store"
              className="inline-flex bg-[#008066] text-white border-2 border-black font-bold px-5 py-3 shadow-[3px_3px_0px_#000000] hover:bg-[#293241]"
            >
              Explore the Store
            </Link>

            <Link
              href="/store/checkout"
              className="inline-flex items-center gap-2 border-2 border-black bg-white font-bold px-5 py-3 text-sm"
            >
              Resume Checkout
            </Link>

          </div>

        </section>

      ) : (

        <div className="grid lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-6 lg:gap-9 items-start">

          {/* MERCHANDISE */}

          <section className="border-2 border-black bg-white shadow-[4px_4px_0px_#000000]">

            <h2 className="px-4 py-3 bg-[#F4F1EA] border-b-2 border-black font-extrabold text-lg">
              Merchandise
            </h2>

            {lines.map((line) => (

              <article
                key={line.key}
                className="flex gap-3 p-3 sm:p-4 border-b border-black/20 last:border-b-0"
              >

                <Link
                  href={'/store/' + encodeURIComponent(line.product_id)}
                  className="relative w-24 h-24 sm:w-28 sm:h-28 shrink-0 border border-black bg-[#F4F1EA] overflow-hidden"
                >

                  {line.image_url ? (

                    <Image
                      src={line.image_url}
                      alt={line.title + ' — ' + line.color}
                      fill
                      unoptimized
                      sizes="112px"
                      className="object-contain"
                    />

                  ) : (

                    <ShoppingBag className="w-8 h-8 mx-auto mt-8 text-[#008066]" />

                  )}

                </Link>

                <div className="min-w-0 flex-1">

                  <Link
                    href={'/store/' + encodeURIComponent(line.product_id)}
                    className="font-extrabold text-sm sm:text-base hover:text-[#008066]"
                  >
                    {line.title}
                  </Link>

                  <p className="text-xs text-gray-600 mt-1">
                    {line.color} · {line.size}
                  </p>

                  <p className="text-sm font-bold text-[#008066] mt-1.5">
                    {money(line.unit_price * line.quantity)}
                  </p>

                  <div className="flex items-center justify-between gap-3 flex-wrap mt-3">

                    <div className="inline-flex border border-black items-center">

                      <button
                        type="button"
                        disabled={loading || line.quantity <= 1}
                        onClick={() =>
                          updateCartQuantity(
                            line.key,
                            line.quantity - 1
                          )
                        }
                        aria-label={'Decrease quantity of ' + line.title}
                        className="p-2 hover:bg-[#F4F1EA] disabled:opacity-30"
                      >
                        <Minus className="w-4 h-4" />
                      </button>

                      <span className="px-3 text-sm font-bold tabular-nums">
                        {line.quantity}
                      </span>

                      <button
                        type="button"
                        disabled={loading || line.quantity >= 99}
                        onClick={() =>
                          updateCartQuantity(
                            line.key,
                            line.quantity + 1
                          )
                        }
                        aria-label={'Increase quantity of ' + line.title}
                        className="p-2 hover:bg-[#F4F1EA] disabled:opacity-30"
                      >
                        <Plus className="w-4 h-4" />
                      </button>

                    </div>

                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => removeCartLine(line.key)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#C62828] hover:underline disabled:opacity-40"
                    >
                      <Trash2 className="w-4 h-4" />
                      Remove
                    </button>

                  </div>

                </div>

              </article>

            ))}

            <div className="flex items-center justify-between px-4 py-4 border-t-2 border-black bg-[#F4F1EA]">

              <span className="text-sm font-bold">
                Estimated subtotal
              </span>

              <span className="text-xl font-extrabold text-[#008066]">
                {money(estimatedSubtotal)}
              </span>

            </div>

          </section>

          {/* CHECKOUT DETAILS */}

          <section className="border-2 border-black bg-[#F4F1EA] shadow-[4px_4px_0px_#000000] p-4 sm:p-6">

            <h2 className="text-xl font-extrabold mb-2">
              Checkout Details
            </h2>

            <p className="text-sm text-gray-600 mb-5">
              Enter your contact and delivery information to
              review your final total and complete payment.
            </p>

            <form
              onSubmit={continueCheckout}
              className="space-y-4"
            >

              <label className="block text-sm font-bold">

                Full name

                <input
                  className={inputClass + ' mt-1'}
                  required
                  maxLength={150}
                  autoComplete="name"
                  disabled={loading}
                  value={contact.full_name}
                  onChange={(e) =>
                    setContact({
                      ...contact,
                      full_name: e.target.value,
                    })
                  }
                />

              </label>

              <label className="block text-sm font-bold">

                Phone number (with country code)

                <input
                  className={inputClass + ' mt-1'}
                  required
                  type="tel"
                  maxLength={40}
                  autoComplete="tel"
                  disabled={loading}
                  value={contact.phone_number}
                  onChange={(e) =>
                    setContact({
                      ...contact,
                      phone_number: e.target.value,
                    })
                  }
                />

              </label>

              <label className="block text-sm font-bold">

                Email{' '}
                <span className="text-gray-500 font-normal">
                  (required when paying)
                </span>

                <input
                  className={inputClass + ' mt-1'}
                  type="email"
                  maxLength={254}
                  autoComplete="email"
                  disabled={loading}
                  value={contact.email}
                  onChange={(e) =>
                    setContact({
                      ...contact,
                      email: e.target.value,
                    })
                  }
                />

              </label>

              <DeliveryAddressFields
                value={address}
                onChange={setAddress}
                disabled={loading}
                inputClass={inputClass}
              />

              {error && (

                <div
                  role="alert"
                  className="flex gap-2 bg-red-50 border border-[#C62828] text-[#C62828] p-3 text-sm"
                >

                  <AlertCircle className="w-5 h-5 shrink-0" />

                  <div>

                    {error}

                    <p className="text-xs mt-1">
                      If confirmation was interrupted, retry with
                      the same items and contact details to avoid
                      duplicate bookings.
                    </p>

                  </div>

                </div>

              )}

              <p className="text-xs text-gray-600 leading-relaxed">
                Your final merchandise prices and available
                shipping rates will be confirmed before payment.
                No payment is taken until you approve the total.
              </p>

              <button
                type="submit"
                disabled={loading || !lines.length}
                className="w-full flex items-center justify-center gap-2 bg-[#008066] text-white border-2 border-black shadow-[3px_3px_0px_#000000] font-extrabold px-4 py-3 hover:bg-[#293241] disabled:opacity-50 disabled:cursor-not-allowed"
              >

                {loading ? (

                  <Loader2 className="w-5 h-5 animate-spin" />

                ) : (

                  <CreditCard className="w-5 h-5" />

                )}

                {loading
                  ? 'Preparing Checkout...'
                  : 'Proceed to Checkout'}

              </button>

            </form>

          </section>

        </div>

      )}

    </main>
  );
}