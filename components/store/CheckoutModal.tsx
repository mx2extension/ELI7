
'use client';

import React, { useState } from 'react';
import { StoreProduct, OrderPayload } from '@/types';
import { supabase } from '@/lib/supabase/client';
import { X, CheckCircle2, Loader2 } from 'lucide-react';

interface Props {
  product: StoreProduct;
  onClose: () => void;
}

const colorMap: Record<string, string> = {
  Green: '#008066',
  Cream: '#F4F1EA',
  Black: '#000000',
  'Navy Blue': '#293241',
  Red: '#C62828',
};

export default function CheckoutModal({ product, onClose }: Props) {
  const availableSizes = product.sizes || [];
  const availableColors = product.colors || [];

  const [size, setSize] = useState(availableSizes[0] || '');
  const [color, setColor] = useState(availableColors[0] || '');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [formData, setFormData] = useState({
    full_name: '',
    phone_number: '',
    email: '',
    delivery_address: '',
  });

  // Automatically display the image belonging to the selected colour.
  const selectedImage =
    (color && product.color_images?.[color]) || product.image_url;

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

    if (loading) return;

    if (!size || !color) {
      setErrorMessage('Please select a size and colour.');
      return;
    }

    if (
      !availableSizes.includes(size) ||
      !availableColors.includes(color)
    ) {
      setErrorMessage('Please select valid product options.');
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
      const payload: OrderPayload = {
        product_id: product.id,
        full_name: formData.full_name.trim(),
        phone_number: formData.phone_number.trim(),
        email: formData.email.trim() || null,
        delivery_address: formData.delivery_address.trim(),
        size,
        color,
        quantity,
        total_price: totalPrice,
      };

      const { error } = await supabase
        .from('store_orders')
        .insert([payload]);

      if (error) {
        console.error('Error saving order:', error);

        setErrorMessage(
          'We could not place your order. Please try again.'
        );

        return;
      }

      setSuccess(true);
    } catch (error) {
      console.error('Unexpected order error:', error);

      setErrorMessage('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full bg-white border-2 border-black px-3 py-3 text-sm text-[#293241] outline-none focus:border-[#008066] focus:ring-1 focus:ring-[#008066] transition-all';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-[#F4F1EA] border-2 border-black shadow-[8px_8px_0px_#000000] w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {success ? (
          <div className="p-10 text-center space-y-5">
            <div className="w-16 h-16 bg-[#008066] text-white flex items-center justify-center border-2 border-black shadow-[4px_4px_0px_#000000] mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <h3 className="text-2xl font-extrabold text-[#293241]">
              Order Booked!
            </h3>

            <p className="text-gray-700 font-medium leading-relaxed">
              Thank you for supporting our mission. Our team will contact
              you shortly via phone to confirm delivery and payment details.
            </p>

            <button
              onClick={onClose}
              className="bg-[#008066] text-white font-bold uppercase px-8 py-3 border-2 border-black shadow-[3px_3px_0px_#000000] hover:bg-[#293241] transition-colors"
            >
              Close
            </button>
          </div>
        ) : (
          <>
            {/* HEADER */}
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
                onClick={onClose}
                aria-label="Close checkout"
                className="p-2 border border-white/50 hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">

              {/* PRODUCT SUMMARY */}
              <div className="flex gap-4 items-center border-b border-black/20 pb-4">
                <img
                  key={selectedImage}
                  src={selectedImage}
                  alt={`${product.title}${color ? ` - ${color}` : ''}`}
                  className="w-20 h-20 object-cover border-2 border-black transition-all duration-300"
                />

                <div>
                  <p className="font-extrabold text-[#293241]">
                    {product.title}
                  </p>

                  <p className="text-sm text-gray-600">
                    ₦{Number(product.price).toLocaleString('en-NG')} per item
                  </p>

                  {color && (
                    <p className="text-xs font-bold text-[#008066] mt-1">
                      Selected Colour: {color}
                    </p>
                  )}
                </div>
              </div>

              {/* SIZE SELECTION */}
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

              {/* COLOUR SELECTION */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#293241] mb-3">
                  Select Colour *
                </label>

                <div className="flex flex-wrap gap-4">
                  {availableColors.map((c) => {
                    const hex = colorMap[c] || c;

                    const hasImage = Boolean(
                      product.color_images?.[c]
                    );

                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => {
                          setColor(c);
                          setErrorMessage('');
                        }}
                        className="flex flex-col items-center gap-1.5"
                        aria-label={`Select ${c}`}
                        aria-pressed={color === c}
                        title={c}
                      >
                        <span
                          className={`w-10 h-10 rounded-full border-2 border-black transition-all ${
                            color === c
                              ? 'ring-2 ring-[#008066] ring-offset-2 scale-110'
                              : 'hover:scale-105'
                          }`}
                          style={{ backgroundColor: hex }}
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
                    );
                  })}
                </div>
              </div>

              {/* QUANTITY */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#293241] mb-2">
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
                        Math.max(1, parseInt(e.target.value) || 1)
                      )
                    )
                  }
                  className={inputClass}
                  required
                />
              </div>

              {/* CUSTOMER DETAILS */}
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
                    required
                    rows={3}
                    value={formData.delivery_address}
                    onChange={handleInputChange}
                    className={`${inputClass} resize-none`}
                  />
                </div>
              </div>

              {/* ERROR MESSAGE */}
              {errorMessage && (
                <div className="bg-red-100 border-2 border-[#C62828] text-[#C62828] p-3 text-sm font-semibold">
                  {errorMessage}
                </div>
              )}

              {/* TOTAL */}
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
