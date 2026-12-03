
'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { StoreProduct } from '@/types';
import { ShoppingBag, Share2, Check, ArrowLeft } from 'lucide-react';
import CheckoutModal from '@/components/store/CheckoutModal';

interface Props {
  product: StoreProduct;
}

const brandColors: Record<string, string> = {
  Green: '#008066',
  Cream: '#F4F1EA',
  Black: '#000000',
  'Navy Blue': '#293241',
  Red: '#C62828',
};

export default function ProductDetailClient({ product }: Props) {
  const [color, setColor] = useState(product.colors?.[0] || '');
  const [showCheckout, setShowCheckout] = useState(false);
  const [copied, setCopied] = useState(false);

  const selectedImage =
    (color && product.color_images?.[color]) || product.image_url;

  const handleShare = async () => {
    const shareUrl = window.location.href;

    try {
      if (navigator.share) {
        await navigator.share({
          title: product.title,
          text: product.description || 'Support ELI7 Foundation.',
          url: shareUrl,
        });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      }
    } catch (error) {
      if (error instanceof Error && error.name !== 'AbortError') {
        try {
          await navigator.clipboard.writeText(shareUrl);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 2000);
        } catch {
          console.error('Unable to share or copy product link.');
        }
      }
    }
  };

  return (
    <main className="max-w-6xl mx-auto px-4 py-10 pb-20">
      <Link
        href="/store"
        className="inline-flex items-center gap-2 text-sm font-bold text-[#293241] hover:text-[#008066] mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Store
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* PRODUCT IMAGE */}
        <div className="border-2 border-black shadow-[6px_6px_0px_#000000] bg-white overflow-hidden">
          <div className="aspect-square relative">
            <Image
              src={selectedImage}
              alt={`${product.title}${color ? ` - ${color}` : ''}`}
              fill
              priority
              unoptimized
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>

        {/* PRODUCT INFORMATION */}
        <div className="flex flex-col gap-6">
          <div>
            <span className="inline-block bg-[#C62828] text-white text-xs font-bold uppercase px-3 py-2 border border-black mb-4">
              {product.category.replace('-', ' ')}
            </span>

            <h1 className="text-3xl md:text-4xl font-extrabold text-[#293241]">
              {product.title}
            </h1>

            <p className="text-2xl font-extrabold text-[#008066] mt-4">
              ₦{Number(product.price).toLocaleString('en-NG')}
            </p>
          </div>

          <div className="border-t-2 border-black pt-5">
            <h2 className="font-extrabold text-[#293241] mb-2">
              About this product
            </h2>

            <p className="text-gray-700 leading-relaxed">
              {product.description || 'Support our community initiatives with this purchase.'}
            </p>
          </div>

          {/* COLOUR OPTIONS */}
          {product.colors?.length > 0 && (
            <div>
              <h2 className="text-sm font-extrabold uppercase mb-3 text-[#293241]">
                Available Colours
              </h2>

              <div className="flex flex-wrap gap-4">
                {product.colors.map((itemColor) => (
                  <button
                    key={itemColor}
                    type="button"
                    onClick={() => setColor(itemColor)}
                    aria-label={`Select ${itemColor}`}
                    aria-pressed={color === itemColor}
                    className={`flex flex-col items-center gap-2 ${
                      color === itemColor
                        ? 'scale-110'
                        : 'hover:scale-105'
                    } transition-transform`}
                  >
                    <span
                      className={`w-9 h-9 rounded-full border-2 border-black ${
                        color === itemColor
                          ? 'ring-2 ring-[#008066] ring-offset-2'
                          : ''
                      }`}
                      style={{
                        backgroundColor: brandColors[itemColor] || itemColor,
                      }}
                    />

                    <span className="text-xs font-semibold text-[#293241]">
                      {itemColor}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* SIZES */}
          {product.sizes?.length > 0 && (
            <div>
              <h2 className="text-sm font-extrabold uppercase mb-2 text-[#293241]">
                Available Sizes
              </h2>

              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <span
                    key={size}
                    className="px-4 py-2 border-2 border-black bg-[#F4F1EA] text-sm font-bold text-[#293241]"
                  >
                    {size}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* ACTIONS */}
          <div className="flex flex-wrap gap-4 pt-4">
            <button
              type="button"
              onClick={() => setShowCheckout(true)}
              disabled={!product.colors?.length || !product.sizes?.length}
              className="flex-1 inline-flex justify-center items-center gap-2 bg-[#008066] text-white font-bold uppercase px-5 py-4 border-2 border-black shadow-[4px_4px_0px_#000000] hover:bg-[#293241] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ShoppingBag className="w-5 h-5" />
              Book Order
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center justify-center gap-2 bg-[#F4F1EA] text-[#293241] font-bold px-5 py-4 border-2 border-black shadow-[4px_4px_0px_#000000] hover:bg-gray-200 transition-colors"
            >
              {copied ? (
                <Check className="w-5 h-5" />
              ) : (
                <Share2 className="w-5 h-5" />
              )}
              {copied ? 'Link Copied' : 'Share'}
            </button>
          </div>

          <div className="bg-[#F4F1EA] border-2 border-black p-4 text-sm text-[#293241]">
            ❤️ Every purchase supports ELI7 Foundation's community outreach initiatives. 100% of proceeds go towards community outreach.
          </div>
        </div>
      </div>

      {showCheckout && (
        <CheckoutModal
          product={product}
          onClose={() => setShowCheckout(false)}
        />
      )}
    </main>
  );
}
