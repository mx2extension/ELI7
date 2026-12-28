'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { StoreProduct } from '@/types';
import { ArrowRight, ShoppingBag } from 'lucide-react';

const COLOR_SWATCHES: Record<string, string> = {
  green: '#008066',
  cream: '#F4F1EA',
  'carton cream': '#C9B79C',
  black: '#000000',
  'navy blue': '#293241',
  red: '#C62828',
  white: '#FFFFFF',
  'forest green': '#228B22',
  beige: '#D8C5A8',
  grey: '#808080',
  gray: '#808080',
};

function getColorHex(color: string) {
  const name = color.trim().toLowerCase();

  return COLOR_SWATCHES[name] ?? color.trim();
}

function getAvailableColors(
  colors: string[] | undefined | null
): string[] {
  return Array.from(
    new Set(
      (colors || [])
        .map((color) => color.trim())
        .filter(Boolean)
    )
  );
}

// --------------------------------------------------
// MAIN PRODUCT IMAGE
// --------------------------------------------------

function getProductImage(product: StoreProduct): string {
  // Always prioritise the cover selected by the administrator.

  if (product.image_url?.trim()) {
    return product.image_url.trim();
  }

  // Only use a colour image when there is no main image.

  const firstColorImage = product.colors
    ?.map((color) => product.color_images?.[color])
    .find((image) => Boolean(image?.trim()));

  if (firstColorImage) {
    return firstColorImage.trim();
  }

  return (
    Object.values(product.color_images || {})
      .find((image) => Boolean(image?.trim())) || ''
  );
}

// --------------------------------------------------
// STOREFRONT
// --------------------------------------------------

export default function StoreFront({
  products,
}: {
  products: StoreProduct[];
}) {
  const [activeCategory, setActiveCategory] =
    useState('all');

  const categories = useMemo(
    () => [
      {
        key: 'all',
        label: 'All Items',
      },

      ...Array.from(
        new Set(
          products.map((product) => product.category)
        )
      )
        .filter(
          (category) =>
            category && category !== 'all'
        )
        .sort()
        .map((category) => ({
          key: category,
          label: category.replace(/-/g, ' '),
        })),
    ],
    [products]
  );

  const selectedCategory = categories.some(
    (category) => category.key === activeCategory
  )
    ? activeCategory
    : 'all';

  const filteredProducts = useMemo(() => {
    if (selectedCategory === 'all') {
      return products;
    }

    return products.filter(
      (product) =>
        product.category === selectedCategory
    );
  }, [selectedCategory, products]);

  return (
    <div className="max-w-7xl mx-auto px-1 sm:px-2 md:px-3 pb-12">

      {/* CATEGORY FILTERS */}

      <div className="flex flex-wrap gap-3 mb-10 border-b-2 border-black pb-6">
        {categories.map((cat) => (
          <button
            key={cat.key}
            type="button"
            aria-pressed={selectedCategory === cat.key}
            onClick={() => setActiveCategory(cat.key)}
            className={`px-5 py-2.5 text-sm font-bold uppercase tracking-wider border-2 border-black transition-all shadow-[3px_3px_0px_#000000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none ${
              selectedCategory === cat.key
                ? 'bg-[#008066] text-white'
                : 'bg-[#F4F1EA] text-[#293241] hover:bg-[#293241] hover:text-white'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* PRODUCT GRID */}

      {filteredProducts.length === 0 ? (
        <div className="text-center py-20 bg-[#F4F1EA] border-2 border-black">

          <ShoppingBag className="w-12 h-12 mx-auto text-[#008066] mb-4" />

          <h3 className="text-xl font-bold text-[#293241]">
            No products available
          </h3>

          <p className="text-gray-600 text-sm mt-2">
            Please check back soon for new merchandise.
          </p>

        </div>
      ) : (
        <div className="grid grid-cols-1 min-[360px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">

          {filteredProducts.map((product) => {
            const currentImage =
              getProductImage(product);

            const availableColors =
              getAvailableColors(product.colors);

            const accessibleColorLabel =
              availableColors.length
                ? `, available colours: ${availableColors.join(', ')}`
                : '';

            return (
              <Link
                key={product.id}
                href={`/store/${product.id}`}
                aria-label={`View ${product.title}, ₦${Number(product.price).toLocaleString('en-NG')}${accessibleColorLabel}`}
                className="group min-w-0 bg-[#F4F1EA] border-2 border-black shadow-[6px_6px_0px_#000000] flex flex-col overflow-hidden hover:-translate-y-1 transition-transform focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#008066]"
              >

                {/* ADMINISTRATOR'S SELECTED COVER */}

                <div className="relative aspect-square border-b-2 border-black bg-white overflow-hidden">

                  {currentImage ? (
                    <img
                      src={currentImage}
                      alt={product.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-[1.025] transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">

                      <ShoppingBag className="w-10 h-10 text-[#293241]/30" />

                    </div>
                  )}

                </div>

                <div className="p-3 sm:p-4 flex flex-1 flex-col gap-2">

                  {/* AVAILABLE COLOURS */}

                  {availableColors.length > 0 && (
                    <div
                      className="flex flex-wrap items-center gap-1.5"
                      aria-hidden="true"
                    >
                      {availableColors.map((color) => (
                        <span
                          key={color}
                          title={color}
                          className="block w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full border border-black/60 bg-[#E8E5DE]"
                          style={{
                            backgroundColor:
                              getColorHex(color),
                          }}
                        />
                      ))}
                    </div>
                  )}

                  {/* PRODUCT TITLE */}

                  <h3 className="text-sm sm:text-base lg:text-lg font-extrabold text-[#293241] leading-tight break-words line-clamp-2 group-hover:text-[#008066]">
                    {product.title}
                  </h3>

                  {/* PRODUCT PRICE */}

                  <div className="flex items-center justify-between gap-2 mt-auto">

                    <span className="text-base sm:text-lg font-extrabold text-[#008066] break-words">
                      ₦{Number(product.price).toLocaleString('en-NG')}
                    </span>

                    <span
                      aria-hidden="true"
                      className="shrink-0 w-7 h-7 flex items-center justify-center border border-black bg-white text-[#293241] group-hover:bg-[#008066] group-hover:text-white transition-colors"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </span>

                  </div>
                </div>
              </Link>
            );
          })}

        </div>
      )}
    </div>
  );
}