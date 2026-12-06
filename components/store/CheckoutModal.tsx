
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { StoreProduct } from '@/types';
import {
  X,
  CheckCircle2,
  Loader2,
  Copy,
  Check,
  Download,
  PackageSearch,
  ShieldCheck,
} from 'lucide-react';

interface Props {
  product: StoreProduct;
  onClose: () => void;
  initialColor?: string;
}

interface OrderConfirmation {
  order_id: string;
  tracking_reference: string;
  tracking_secret: string;
  status: string;
}

const colorMap: Record<string, string> = {
  Green: '#008066',
  Cream: '#F4F1EA',
  Black: '#000000',
  'Navy Blue': '#293241',
  Red: '#C62828',
};

export default function CheckoutModal({
  product,
  onClose,
  initialColor,
}: Props) {
  const availableSizes = product.sizes || [];
  const availableColors = product.colors || [];

  const [size, setSize] = useState(availableSizes[0] || '');

  const [color, setColor] = useState(
    initialColor && availableColors.includes(initialColor)
      ? initialColor
      : availableColors[0] || ''
  );

  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [confirmation, setConfirmation] =
    useState<OrderConfirmation | null>(null);

  const [errorMessage, setErrorMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const [formData, setFormData] = useState({
    full_name: '',
    phone_number: '',
    email: '',
    delivery_address: '',
  });

  const selectedImage =
    (color && product.color_images?.[color]) ||
    product.image_url;

  const totalPrice = Number(product.price) * quantity;

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (loading || confirmation) return;

    if (
      !availableSizes.includes(size) ||
      !availableColors.includes(color)
    ) {
      setErrorMessage('Please select a valid size and colour.');
      return;
    }

    if (
      !formData.full_name.trim() ||
      !formData.phone_number.trim() ||
      !formData.delivery_address.trim()
    ) {
      setErrorMessage('Please complete all required fields.');
      return;
    }

    setLoading(true);
    setErrorMessage('');

    try {
      const response = await fetch('/api/store/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          product_id: product.id,
          full_name: formData.full_name.trim(),
          phone_number: formData.phone_number.trim(),
          email: formData.email.trim() || null,
          delivery_address: formData.delivery_address.trim(),
          size,
          color,
          quantity,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.error || 'Unable to book your order.'
        );
      }

      setConfirmation(result);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  function getConfirmationText() {
    if (!confirmation) return '';

    return [
      'ELI7 FOUNDATION SUPPORT STORE',
      'ORDER BOOKING CONFIRMATION',
      '',
      `Product: ${product.title}`,
      `Size: ${size}`,
      `Colour: ${color}`,
      `Quantity: ${quantity}`,
      '',
      `Tracking Reference: ${confirmation.tracking_reference}`,
      `Private Tracking Code: ${confirmation.tracking_secret}`,
      '',
      'Order Status: Received',
      '',
      'Track your order:',
      `${window.location.origin}/store/track`,
      '',
      'Keep your private tracking code safe.',
      'This confirmation is not a payment receipt.',
      'Our team will contact you to confirm payment and delivery.',
      '',
      'Thank you for supporting ELI7 Foundation.',
    ].join('\n');
  }

  async function copyTrackingDetails() {
    if (!confirmation) return;

    try {
      await navigator.clipboard.writeText(
        getConfirmationText()
      );

      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setErrorMessage(
        'Unable to copy. Please download your confirmation instead.'
      );
    }
  }

  function downloadConfirmation() {
    if (!confirmation) return;

    const blob = new Blob(
      [getConfirmationText()],
      { type: 'text/plain;charset=utf-8' }
    );

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');

    anchor.href = url;
    anchor.download =
      `${confirmation.tracking_reference}-confirmation.txt`;

    anchor.click();

    window.setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  function handleClose() {
    if (loading) return;

    if (
      confirmation &&
      !window.confirm(
        'Have you saved your tracking reference and private tracking code?'
      )
    ) {
      return;
    }

    onClose();
  }

  const inputClass =
    'w-full bg-white border-2 border-black px-3 py-3 text-sm text-[#293241] outline-none focus:border-[#008066] focus:ring-1 focus:ring-[#008066] transition-all';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={handleClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Complete your order"
        className="bg-[#F4F1EA] border-2 border-black shadow-[8px_8px_0px_#000000] w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {confirmation ? (
          <div className="p-6 md:p-8 space-y-5">
            <div className="text-center space-y-3">
              <div className="w-16 h-16 bg-[#008066] text-white flex items-center justify-center border-2 border-black shadow-[4px_4px_0px_#000000] mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <h3 className="text-2xl font-extrabold text-[#293241]">
                Order Booked!
              </h3>

              <p className="text-sm text-gray-700 leading-relaxed">
                Thank you for supporting our mission. Our team
                will contact you shortly to confirm delivery
                and payment details.
              </p>
            </div>

            <div className="border-2 border-black bg-white p-4 flex gap-3 items-center">
              <img
                src={selectedImage}
                alt={product.title}
                className="w-16 h-16 object-cover border border-black"
              />

              <div>
                <p className="font-extrabold text-sm text-[#293241]">
                  {product.title}
                </p>

                <p className="text-xs text-gray-600 mt-1">
                  {color} / {size} / Quantity: {quantity}
                </p>

                <p className="text-xs font-bold text-[#008066] mt-1">
                  Order Received
                </p>
              </div>
            </div>

            <div className="border-2 border-black bg-white p-4 space-y-4">
              <div className="flex items-center gap-2">
                <PackageSearch className="w-5 h-5 text-[#008066]" />

                <h4 className="font-extrabold text-[#293241]">
                  Your Tracking Details
                </h4>
              </div>

              <div>
                <p className="text-[10px] uppercase font-bold text-gray-500 mb-1">
                  Tracking Reference
                </p>

                <p className="font-mono text-sm font-bold break-all text-[#293241] bg-[#F4F1EA] border border-black p-3 select-all">
                  {confirmation.tracking_reference}
                </p>
              </div>

              <div>
                <p className="text-[10px] uppercase font-bold text-gray-500 mb-1">
                  Private Tracking Code
                </p>

                <p className="font-mono text-sm font-bold break-all text-[#293241] bg-[#F4F1EA] border border-black p-3 select-all">
                  {confirmation.tracking_secret}
                </p>
              </div>

              <div className="flex items-start gap-2 text-xs text-gray-700">
                <ShieldCheck className="w-5 h-5 text-[#008066] shrink-0" />

                <p>
                  Save both details before closing this window.
                  Your private tracking code gives access to
                  your order information. Do not share it publicly.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={copyTrackingDetails}
                  className="flex items-center justify-center gap-2 border-2 border-black bg-[#F4F1EA] p-3 text-xs font-bold text-[#293241]"
                >
                  {copied ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}

                  {copied ? 'Copied!' : 'Copy Details'}
                </button>

                <button
                  type="button"
                  onClick={downloadConfirmation}
                  className="flex items-center justify-center gap-2 border-2 border-black bg-[#F4F1EA] p-3 text-xs font-bold text-[#293241]"
                >
                  <Download className="w-4 h-4" />
                  Save Details
                </button>
              </div>
            </div>

            {errorMessage && (
              <p className="text-xs font-bold text-[#C62828]">
                {errorMessage}
              </p>
            )}

            <Link
              href="/store/track"
              onClick={(e) => {
                if (
                  !window.confirm(
                    'Have you saved your tracking details?'
                  )
                ) {
                  e.preventDefault();
                }
              }}
              className="flex items-center justify-center gap-2 bg-[#008066] text-white font-bold uppercase px-5 py-4 border-2 border-black shadow-[3px_3px_0px_#000000] hover:bg-[#293241]"
            >
              <PackageSearch className="w-5 h-5" />
              Track Your Order
            </Link>

            <button
              type="button"
              onClick={handleClose}
              className="w-full text-sm font-bold text-[#293241] py-2"
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between p-5 border-b-2 border-black bg-[#293241] text-white">
              <div>
                <h3 className="text-xl font-extrabold">
                  Complete Your Order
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

            <form
              onSubmit={handleSubmit}
              className="p-6 space-y-5"
            >
              <fieldset
                disabled={loading}
                className="space-y-5 disabled:opacity-70"
              >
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

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#293241] mb-2">
                    Select Size *
                  </label>

                  <div className="flex flex-wrap gap-2">
                    {availableSizes.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSize(s)}
                        className={`min-w-12 px-4 py-3 border-2 border-black text-sm font-bold transition-colors ${
                          size === s
                            ? 'bg-[#008066] text-white shadow-[2px_2px_0px_#000000]'
                            : 'bg-white text-[#293241] hover:bg-[#F4F1EA]'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#293241] mb-3">
                    Select Colour *
                  </label>

                  <div className="flex flex-wrap gap-4">
                    {availableColors.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => {
                          setColor(c);
                          setErrorMessage('');
                        }}
                        aria-label={`Select ${c}`}
                        aria-pressed={color === c}
                        className="flex flex-col items-center gap-1.5"
                      >
                        <span
                          className={`w-10 h-10 rounded-full border-2 border-black transition-all ${
                            color === c
                              ? 'ring-2 ring-[#008066] ring-offset-2 scale-110'
                              : 'hover:scale-105'
                          }`}
                          style={{
                            backgroundColor: colorMap[c] || c,
                          }}
                        />

                        <span className="text-[10px] font-bold text-[#293241]">
                          {c}
                        </span>

                        {color === c && (
                          <span className="text-[9px] font-bold text-[#008066]">
                            SELECTED
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase mb-2 text-[#293241]">
                    Quantity
                  </label>

                  <input
                    type="number"
                    min="1"
                    max="99"
                    value={quantity}
                    onChange={(e) =>
                      setQuantity(
                        Math.min(
                          99,
                          Math.max(
                            1,
                            parseInt(e.target.value) || 1
                          )
                        )
                      )
                    }
                    className={inputClass}
                    required
                  />
                </div>

                <div className="space-y-4 pt-2">
                  <h4 className="text-sm font-extrabold uppercase text-[#293241] border-b border-black/20 pb-2">
                    Your Contact Details
                  </h4>

                  <div>
                    <label className="block text-xs font-bold uppercase mb-2 text-[#293241]">
                      Full Name *
                    </label>

                    <input
                      type="text"
                      name="full_name"
                      autoComplete="name"
                      maxLength={150}
                      required
                      value={formData.full_name}
                      onChange={handleInputChange}
                      className={inputClass}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase mb-2 text-[#293241]">
                        Phone Number *
                      </label>

                      <input
                        type="tel"
                        name="phone_number"
                        autoComplete="tel"
                        maxLength={40}
                        required
                        value={formData.phone_number}
                        onChange={handleInputChange}
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase mb-2 text-[#293241]">
                        Email (Optional)
                      </label>

                      <input
                        type="email"
                        name="email"
                        autoComplete="email"
                        maxLength={254}
                        value={formData.email}
                        onChange={handleInputChange}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase mb-2 text-[#293241]">
                      Delivery Address *
                    </label>

                    <textarea
                      name="delivery_address"
                      autoComplete="street-address"
                      maxLength={1000}
                      required
                      rows={3}
                      value={formData.delivery_address}
                      onChange={handleInputChange}
                      className={`${inputClass} resize-none`}
                    />
                  </div>
                </div>
              </fieldset>

              {errorMessage && (
                <div
                  role="alert"
                  className="bg-red-100 border-2 border-[#C62828] text-[#C62828] p-3 text-sm font-semibold"
                >
                  {errorMessage}
                </div>
              )}

              <div className="flex items-start gap-2 text-xs text-gray-600">
                <ShieldCheck className="w-5 h-5 text-[#008066] shrink-0" />

                <p>
                  No account required. You will receive private
                  tracking details after booking your order.
                </p>
              </div>

              <div className="flex items-center justify-between pt-4 border-t-2 border-black gap-4">
                <div>
                  <p className="text-xs font-bold uppercase text-gray-500">
                    Total
                  </p>

                  <p className="text-2xl font-extrabold text-[#293241]">
                    ₦{totalPrice.toLocaleString('en-NG')}
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading || !size || !color}
                  className="bg-[#C62828] text-white font-bold text-sm uppercase px-5 py-3 border-2 border-black shadow-[4px_4px_0px_#000000] hover:bg-[#293241] transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    'Confirm Order'
                  )}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
