
'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { StoreProduct } from '@/types';
import { ShoppingBag } from 'lucide-react';
import CheckoutModal from './CheckoutModal';

const categories = [
  { key: 'all', label: 'All Items' },
  { key: 't-shirts', label: 'T-Shirts' },
  { key: 'sweatshirts', label: 'Sweatshirts' },
  { key: 'face-caps', label: 'Face Caps' },
];

const brandColors: Record<string, string> = {
  Green: '#008066',
  Cream: '#F4F1EA',
  Black: '#000000',
  'Navy Blue': '#293241',
  Red: '#C62828',
};

const getColorHex = (color: string) => {
  return brandColors[color] || color;
};

export default function StoreFront({
  products,
}: {
  products: StoreProduct[];
}) {
  const [activeCategory, setActiveCategory] = useState('all');

  const [selectedProduct, setSelectedProduct] =
    useState<StoreProduct | null>(null);

  // Tracks the colour currently being previewed on each product card.
  const [previewColors, setPreviewColors] = useState<
    Record<string, string>
  >({});

  const filteredProducts = useMemo(() => {
    if (activeCategory === 'all') return products;

    return products.filter(
      (product) => product.category === activeCategory
    );
  }, [activeCategory, products]);

  // Get the correct image for the selected colour.
  const getProductImage = (product: StoreProduct) => {
    const selectedColor = previewColors[product.id];

    if (selectedColor && product.color_images?.[selectedColor]) {
      return product.color_images[selectedColor];
    }

    // If no colour has been selected, use the first available colour image.
    const firstColorImage = product.colors
      ?.map((color) => product.color_images?.[color])
      .find((image) => Boolean(image));

    return firstColorImage || product.image_url;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 pb-20">

      {/* CATEGORY FILTERS */}
      <div className="flex flex-wrap gap-3 mb-10 border-b-2 border-black pb-6">
        {categories.map((cat) => (
          <button
            key={cat.key}
            type="button"
            onClick={() => setActiveCategory(cat.key)}
            className={`px-5 py-2.5 text-sm font-bold uppercase tracking-wider border-2 border-black transition-all shadow-[3px_3px_0px_#000000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none ${
              activeCategory === cat.key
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProducts.map((product) => {
            const currentImage = getProductImage(product);
            const selectedColor = previewColors[product.id];

            return (
              <div
                key={product.id}
                className="bg-[#F4F1EA] border-2 border-black shadow-[6px_6px_0px_#000000] flex flex-col overflow-hidden hover:-translate-y-1 transition-transform"
              >
                {/* PRODUCT IMAGE - OPENS INDIVIDUAL PRODUCT PAGE */}
                <Link
                  href={`/store/${product.id}`}
                  className="block aspect-square border-b-2 border-black bg-white overflow-hidden relative"
                  aria-label={`View ${product.title}`}
                >
                  <img
                    key={currentImage}
                    src={currentImage}
                    alt={
                      selectedColor
                        ? `${product.title} - ${selectedColor}`
                        : product.title
                    }
                    className="w-full h-full object-cover transition-opacity duration-300"
                  />

                  <span className="absolute top-3 right-3 bg-[#C62828] text-white font-bold text-[10px] uppercase tracking-wider px-3 py-1.5 border border-black">
                    {product.category.replace('-', ' ')}
                  </span>

                  {selectedColor && (
                    <span className="absolute bottom-3 left-3 bg-white text-[#293241] font-bold text-[10px] uppercase tracking-wider px-3 py-1.5 border-2 border-black">
                      {selectedColor}
                    </span>
                  )}
                </Link>

                {/* PRODUCT DETAILS */}
                <div className="p-5 flex flex-col flex-grow justify-between gap-5">
                  <div>
                    <h3 className="text-xl font-extrabold text-[#293241] leading-tight">
                      <Link
                        href={`/store/${product.id}`}
                        className="hover:text-[#008066] transition-colors"
                      >
                        {product.title}
                      </Link>
                    </h3>

                    <p className="text-black/60 text-sm mt-2 line-clamp-2">
                      {product.description}
                    </p>

                    {/* AVAILABLE COLOURS */}
                    {product.colors?.length > 0 && (
                      <div className="mt-4">
                        <p className="text-[10px] uppercase tracking-wider font-bold text-[#293241] mb-2">
                          Available Colours — Select to Preview
                        </p>

                        <div className="flex flex-wrap gap-3">
                          {product.colors.map((color) => {
                            const isSelected =
                              selectedColor === color;

                            const hasImage = Boolean(
                              product.color_images?.[color]
                            );

                            return (
                              <button
                                key={color}
                                type="button"
                                onClick={() =>
                                  setPreviewColors((previous) => ({
                                    ...previous,
                                    [product.id]: color,
                                  }))
                                }
                                title={`${color}${hasImage ? ' — image available' : ''}`}
                                aria-label={`Preview ${color} ${product.title}`}
                                aria-pressed={isSelected}
                                className={`w-8 h-8 rounded-full border-2 border-black shadow-sm transition-all ${
                                  isSelected
                                    ? 'ring-2 ring-[#008066] ring-offset-2 scale-110'
                                    : 'hover:scale-110'
                                }`}
                                style={{
                                  backgroundColor: getColorHex(color),
                                }}
                              />
                            );
                          })}
                        </div>

                        {selectedColor && (
                          <p className="text-xs text-[#008066] font-semibold mt-2">
                            Previewing: {selectedColor}
                          </p>
                        )}
                      </div>
                    )}

                    {/* AVAILABLE SIZES */}
                    {product.sizes?.length > 0 && (
                      <div className="mt-3">
                        <p className="text-[10px] uppercase tracking-wider font-bold text-[#293241] mb-1">
                          Available Sizes
                        </p>

                        <p className="text-xs text-gray-600 font-medium">
                          {product.sizes.join(' · ')}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* PRICE AND ORDER BUTTON */}
                  <div className="flex items-center justify-between gap-3 mt-2">
                    <span className="text-xl md:text-2xl font-extrabold text-[#293241]">
                      ₦{Number(product.price).toLocaleString('en-NG')}
                    </span>

                    <button
                      type="button"
                      onClick={() => setSelectedProduct(product)}
                      disabled={
                        !product.colors?.length ||
                        !product.sizes?.length
                      }
                      className="inline-flex items-center gap-2 bg-[#008066] text-white font-bold text-xs uppercase px-4 py-3 border-2 border-black shadow-[3px_3px_0px_#000000] hover:bg-[#293241] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      Book Order
                    </button>
                  </div>

                  {(!product.colors?.length ||
                    !product.sizes?.length) && (
                    <p className="text-xs text-[#C62828] font-semibold">
                      Product options are being updated.
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CHECKOUT */}
      {selectedProduct && (
        <CheckoutModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </div>
  );
}
