'use client';

import { useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import type { StoreProduct } from '@/types';

import {
  X,
  Loader2,
  CreditCard,
  ShieldCheck,
  PackageSearch,
  Minus,
  Plus,
} from 'lucide-react';

import DeliveryAddressFields, {
  EMPTY_ADDRESS,
  formatDeliveryAddress,
} from '@/components/store/DeliveryAddressFields';

import StorePaymentPanel, {
  rememberStoreCheckout,
  readStoreJson,
  type CheckoutCredentials,
} from '@/components/store/StorePaymentPanel';

interface Props {
  product: StoreProduct;
  onClose: () => void;
  initialColor?: string;
}

const colorMap: Record<string, string> = {
  Green: '#008066',
  'Forest Green': '#174D36',
  Cream: '#F4F1EA',
  'Carton Cream': '#C9B79C',
  Black: '#0A0A0A',
  White: '#FFFFFF',
  'Navy Blue': '#293241',
  Red: '#C62828',
};

const inputClass =
  'w-full bg-white border-2 border-black px-3 py-3 text-sm text-[#293241] outline-none focus:border-[#008066] focus:ring-1 focus:ring-[#008066]';

export default function CheckoutModal({
  product,
  onClose,
  initialColor,
}: Props) {

  const availableSizes = product.sizes || [];
  const availableColors = product.colors || [];

  const [size, setSize] = useState(
    availableSizes[0] || ''
  );

  const [color, setColor] = useState(
    initialColor && availableColors.includes(initialColor)
      ? initialColor
      : availableColors[0] || ''
  );

  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [checkout, setCheckout] =
    useState<CheckoutCredentials | null>(null);

  const [contact, setContact] = useState({
    full_name: '',
    phone_number: '',
    email: '',
  });

  const [address, setAddress] = useState(EMPTY_ADDRESS);

  const submitting = useRef(false);

  const selectedImage =
    (color && product.color_images?.[color]) ||
    product.image_url;

  const totalPrice =
    Number(product.price) * quantity;

  // --------------------------------------------------
  // CHECKOUT
  // --------------------------------------------------

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {

    e.preventDefault();

    if (submitting.current || checkout) return;

    if (
      !availableSizes.includes(size) ||
      !availableColors.includes(color)
    ) {
      setErrorMessage(
        'Please select a valid size and colour.'
      );

      return;
    }

    if (
      !contact.full_name.trim() ||
      !contact.phone_number.trim()
    ) {
      setErrorMessage(
        'Please complete your contact details.'
      );

      return;
    }

    submitting.current = true;

    setLoading(true);
    setErrorMessage('');

    try {

      const response = await fetch('/api/store/orders', {

        method: 'POST',

        headers: {
          'Content-Type': 'application/json',
        },

        cache: 'no-store',

        body: JSON.stringify({
          product_id: product.id,

          full_name: contact.full_name.trim(),

          phone_number: contact.phone_number.trim(),

          email: contact.email.trim() || null,

          delivery_address:
            formatDeliveryAddress(address),

          size,
          color,
          quantity,
        }),

      });

      const result = await readStoreJson(response);

      if (!response.ok || !result.success) {
        throw new Error(
          result.error || 'Unable to prepare your checkout.'
        );
      }

      if (
        !/^ELI7-[A-F0-9]{16}$/.test(result.tracking_reference) ||
        !/^[a-f0-9]{32}$/.test(result.tracking_secret)
      ) {
        throw new Error(
          'Your checkout could not be confirmed. Contact the store before creating another booking.'
        );
      }

      const credentials: CheckoutCredentials = {
        reference: result.tracking_reference,
        secret: result.tracking_secret,
        email: contact.email.trim(),
      };

      setCheckout(credentials);

      if (rememberStoreCheckout(credentials)) {
        window.location.assign('/store/checkout');
      }

    } catch (error) {

      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to prepare your checkout.'
      );

    } finally {

      submitting.current = false;
      setLoading(false);

    }
  }

  function handleClose() {

    if (loading) return;

    if (
      checkout &&
      !window.confirm(
        'Have you saved your tracking details?'
      )
    ) {
      return;
    }

    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={handleClose}
    >

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Complete your order"
        onClick={(e) => e.stopPropagation()}
        className="bg-[#F4F1EA] border-2 border-black shadow-[8px_8px_0px_#000000] w-full max-w-lg max-h-[90vh] overflow-y-auto"
      >

        {/* HEADER */}

        <div className="flex items-center justify-between p-5 border-b-2 border-black bg-[#293241] text-white">

          <div>

            <h3 className="text-xl font-extrabold">

              {checkout
                ? 'Complete Your Payment'
                : 'Complete Your Order'}

            </h3>

            <p className="text-xs text-gray-200 mt-1">
              Every purchase supports our community initiatives.
            </p>

          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            aria-label="Close checkout"
            className="p-2 border border-white/50 hover:bg-white/10 disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>

        </div>

        {/* FALLBACK PAYMENT VIEW */}

        {checkout ? (

          <div className="p-4 space-y-5">

            <StorePaymentPanel
              reference={checkout.reference}
              secret={checkout.secret}
              initialEmail={checkout.email}
              showCredentials
            />

            <Link
              href="/store/track"
              onClick={(e) => {
                if (!window.confirm('Have you saved your tracking details?')) {
                  e.preventDefault();
                }
              }}
              className="flex items-center justify-center gap-2 bg-[#008066] text-white px-4 py-3 border-2 border-black font-bold"
            >
              <PackageSearch className="w-5 h-5" />
              Track Your Order
            </Link>

          </div>

        ) : (

          <form
            onSubmit={handleSubmit}
            className="p-5 sm:p-6 space-y-5"
          >

            <fieldset
              disabled={loading}
              className="space-y-5 disabled:opacity-70"
            >

              {/* PRODUCT PREVIEW */}

              <div className="flex gap-4 items-center border-b border-black/20 pb-4">

                <img
                  key={selectedImage}
                  src={selectedImage}
                  alt={`${product.title} - ${color}`}
                  className="w-20 h-20 object-cover border-2 border-black"
                />

                <div>

                  <p className="font-extrabold text-[#293241]">
                    {product.title}
                  </p>

                  <p className="text-sm text-gray-600">
                    ₦{Number(product.price).toLocaleString('en-NG')} per item
                  </p>

                  <p className="text-xs font-bold text-[#008066] mt-1">
                    Selected Colour: {color}
                  </p>

                </div>

              </div>

              {/* SIZE */}

              <div>

                <h4 className="text-xs font-bold uppercase text-[#293241] mb-2">
                  Select Size *
                </h4>

                <div className="flex flex-wrap gap-2">

                  {availableSizes.map((item) => (

                    <button
                      key={item}
                      type="button"
                      aria-pressed={size === item}
                      onClick={() => setSize(item)}
                      className={`min-w-12 px-4 py-3 border-2 border-black text-sm font-bold ${
                        size === item
                          ? 'bg-[#008066] text-white shadow-[2px_2px_0px_#000000]'
                          : 'bg-white text-[#293241] hover:bg-[#F4F1EA]'
                      }`}
                    >
                      {item}
                    </button>

                  ))}

                </div>

              </div>

              {/* COLOURS */}

              <div>

                <h4 className="text-xs font-bold uppercase text-[#293241] mb-3">
                  Select Colour *
                </h4>

                <div className="flex flex-wrap gap-4">

                  {availableColors.map((item) => (

                    <button
                      key={item}
                      type="button"
                      aria-label={`Select ${item}`}
                      aria-pressed={color === item}
                      onClick={() => setColor(item)}
                      className="flex flex-col items-center gap-2"
                    >

                      <span
                        className={`w-9 h-9 rounded-full border-2 border-black ${
                          color === item
                            ? 'ring-2 ring-[#008066] ring-offset-2'
                            : ''
                        }`}
                        style={{
                          backgroundColor:
                            colorMap[item] || item,
                        }}
                      />

                      <span className="text-xs font-bold text-[#293241]">
                        {item}
                      </span>

                    </button>

                  ))}

                </div>

              </div>

              {/* QUANTITY */}

              <div>

                <h4 className="text-xs font-bold uppercase text-[#293241] mb-2">
                  Quantity
                </h4>

                <div className="inline-flex items-center border-2 border-black bg-white">

                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    disabled={quantity <= 1}
                    onClick={() =>
                      setQuantity((previous) =>
                        Math.max(1, previous - 1)
                      )
                    }
                    className="p-3 disabled:opacity-40"
                  >
                    <Minus className="w-4 h-4" />
                  </button>

                  <span className="px-5 font-bold">
                    {quantity}
                  </span>

                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={quantity >= 99}
                    onClick={() =>
                      setQuantity((previous) =>
                        Math.min(99, previous + 1)
                      )
                    }
                    className="p-3 disabled:opacity-40"
                  >
                    <Plus className="w-4 h-4" />
                  </button>

                </div>

              </div>

              {/* CONTACT DETAILS */}

              <div className="space-y-4">

                <h4 className="text-sm font-extrabold uppercase text-[#293241] border-b border-black/20 pb-2">
                  Contact & Delivery Details
                </h4>

                <label className="block text-xs font-bold text-[#293241]">

                  Full Name *

                  <input
                    type="text"
                    autoComplete="name"
                    maxLength={150}
                    required
                    value={contact.full_name}
                    onChange={(e) =>
                      setContact({
                        ...contact,
                        full_name: e.target.value,
                      })
                    }
                    className={inputClass + ' mt-2'}
                  />

                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                  <label className="block text-xs font-bold text-[#293241]">

                    Phone Number *

                    <input
                      type="tel"
                      autoComplete="tel"
                      maxLength={40}
                      required
                      value={contact.phone_number}
                      onChange={(e) =>
                        setContact({
                          ...contact,
                          phone_number: e.target.value,
                        })
                      }
                      className={inputClass + ' mt-2'}
                    />

                  </label>

                  <label className="block text-xs font-bold text-[#293241]">

                    Email (required when paying)

                    <input
                      type="email"
                      autoComplete="email"
                      maxLength={254}
                      value={contact.email}
                      onChange={(e) =>
                        setContact({
                          ...contact,
                          email: e.target.value,
                        })
                      }
                      className={inputClass + ' mt-2'}
                    />

                  </label>

                </div>

                <DeliveryAddressFields
                  value={address}
                  onChange={setAddress}
                  disabled={loading}
                  inputClass={inputClass}
                />

              </div>

            </fieldset>

            {errorMessage && (

              <div
                role="alert"
                className="bg-red-100 border-2 border-[#C62828] text-[#C62828] p-3 text-sm"
              >

                {errorMessage}

                <p className="text-xs mt-2">
                  If checkout was interrupted unexpectedly, confirm
                  whether the order was received before submitting
                  another booking.
                </p>

              </div>

            )}

            <div className="flex items-start gap-2 text-xs text-gray-600">

              <ShieldCheck className="w-5 h-5 shrink-0 text-[#008066]" />

              <p>
                Review the confirmed merchandise and shipping
                total before making a secure payment.
                No account is required.
              </p>

            </div>

            {/* CHECKOUT TOTAL */}

            <div className="border-t-2 border-black pt-4 space-y-4">

              <div className="flex justify-between items-center gap-3">

                <span className="text-sm font-bold text-[#293241]">
                  Merchandise subtotal
                </span>

                <span className="text-xl font-extrabold text-[#008066]">
                  ₦{totalPrice.toLocaleString('en-NG')}
                </span>

              </div>

              <button
                type="submit"
                disabled={loading || !size || !color}
                className="w-full flex items-center justify-center gap-2 bg-[#008066] text-white border-2 border-black shadow-[3px_3px_0px_#000000] font-extrabold px-5 py-4 hover:bg-[#293241] disabled:opacity-50"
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

            </div>

          </form>

        )}

      </div>

    </div>
  );
}