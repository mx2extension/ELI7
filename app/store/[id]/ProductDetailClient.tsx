'use client';

import {
  useId,
  useState,
} from 'react';

import Link from 'next/link';
import Image from 'next/image';

import type { StoreProduct } from '@/types';

import {
  ShoppingBag,
  ShoppingCart,
  Share2,
  Check,
  ArrowLeft,
  ChevronDown,
} from 'lucide-react';

import CheckoutModal from '@/components/store/CheckoutModal';

import {
  addToCart,
  CartButton,
} from '@/components/store/StoreCart';

// --------------------------------------------------
// PRODUCT TYPES
// --------------------------------------------------

type SizeMeasurements = Record<
  string,
  Record<string, number | null>
>;

interface Props {
  product: StoreProduct & {
    size_measurements?: SizeMeasurements | null;
  };
}

type ReferenceKind =
  | 't-shirt'
  | 'hoodie'
  | 'sweatshirt'
  | 'cap';

// --------------------------------------------------
// BRAND COLOURS
// --------------------------------------------------

const brandColors: Record<string, string> = {
  green: '#008066',
  cream: '#F4F1EA',
  'carton cream': '#C9B79C',
  black: '#0A0A0A',
  'navy blue': '#293241',
  red: '#C62828',
  white: '#FFFFFF',
  'forest green': '#228B22',
  beige: '#D8C5A8',
  grey: '#808080',
  gray: '#808080',
};

// --------------------------------------------------
// MEASUREMENT LABELS
// --------------------------------------------------

const measurementLabels: Record<string, string> = {
  chest_width: 'Chest width (laid flat)',

  chest_circumference: 'Chest circumference',

  body_length: 'Body length',

  shoulder_width: 'Shoulder width',

  sleeve_length: 'Sleeve length',

  waist_width: 'Waist width (laid flat)',

  waist_circumference: 'Waist circumference',

  hip_circumference: 'Hip circumference',

  inseam: 'Inseam',

  head_circumference: 'Head circumference',
};

// --------------------------------------------------
// ADULT REFERENCE SIZE CHARTS
// --------------------------------------------------
// Measurements stored in inches.
// Format: [Chest width laid flat, Body length].
//
// Based on example manufacturer specifications:
// T-shirt: Gildan 5000
// Hoodie: Gildan 18500
// Sweatshirt: Gildan 18000
//
// These are reference values, not verified measurements
// of individual ELI7 Foundation merchandise.
// --------------------------------------------------

const referenceCharts: Record<
  Exclude<ReferenceKind, 'cap'>,
  Record<string, [number, number]>
> = {
  't-shirt': {
    S: [18, 28],
    M: [20, 29],
    L: [22, 30],
    XL: [24, 31],
    XXL: [26, 32],
  },

  hoodie: {
    S: [20, 27],
    M: [22, 28],
    L: [24, 29],
    XL: [26, 30],
    XXL: [28, 31],
  },

  sweatshirt: {
    S: [20, 26],
    M: [22, 27],
    L: [24, 28],
    XL: [26, 29],
    XXL: [28, 30],
  },
};

// --------------------------------------------------
// FACE CAP HEAD CIRCUMFERENCE REFERENCES
// --------------------------------------------------

const capReferenceSizes = [
  {
    name: 'S/M',
    low: 56,
    high: 58,
  },

  {
    name: 'M/L',
    low: 58,
    high: 60,
  },

  {
    name: 'L/XL',
    low: 60,
    high: 62,
  },
];

// --------------------------------------------------
// GET COLOUR HEX
// --------------------------------------------------

function getColorHex(color: string) {
  return (
    brandColors[
      color.trim().toLowerCase()
    ] ?? color.trim()
  );
}

// --------------------------------------------------
// KEEP SELECTED OPTION FIRST
// --------------------------------------------------

function selectedFirst(
  options: string[] | null | undefined,
  selected: string
) {
  const values = options || [];

  if (
    !selected ||
    !values.includes(selected)
  ) {
    return [...values];
  }

  return [
    selected,

    ...values.filter(
      (value) => value !== selected
    ),
  ];
}

// --------------------------------------------------
// DETECT PRODUCT CATEGORY
// --------------------------------------------------

function getReferenceKind(
  category: string
): ReferenceKind | null {
  const key = category
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, '-');

  if (
    [
      't-shirts',
      't-shirt',
      'tshirts',
      'tshirt',
      'tee',
      'tees',
    ].includes(key)
  ) {
    return 't-shirt';
  }

  if (
    [
      'hoodie',
      'hoodies',
      'hooded-sweatshirt',
      'hooded-sweatshirts',
    ].includes(key)
  ) {
    return 'hoodie';
  }

  if (
    [
      'sweatshirt',
      'sweatshirts',
      'crewneck',
      'crewnecks',
      'crew-neck-sweatshirt',
      'crew-neck-sweatshirts',
    ].includes(key)
  ) {
    return 'sweatshirt';
  }

  if (
    [
      'cap',
      'caps',
      'face-cap',
      'face-caps',
      'baseball-cap',
      'baseball-caps',
    ].includes(key)
  ) {
    return 'cap';
  }

  return null;
}

// --------------------------------------------------
// CONVERT MEASUREMENTS
// --------------------------------------------------

function getMeasurements(
  chart: SizeMeasurements | null | undefined,
  size: string
) {
  if (!chart || !size) {
    return [];
  }

  const row = chart[size];

  if (
    !row ||
    typeof row !== 'object' ||
    Array.isArray(row)
  ) {
    return [];
  }

  return Object.entries(row).flatMap(
    ([key, cm]) => {

      if (
        typeof cm !== 'number' ||
        !Number.isFinite(cm) ||
        cm <= 0
      ) {
        return [];
      }

      const normalizedKey = key
        .toLowerCase()
        .replace(/_cm$/, '');

      return [
        {
          key,

          label:
            measurementLabels[normalizedKey] ||
            normalizedKey
              .replace(/[_-]+/g, ' ')
              .replace(
                /^./,
                (letter) => letter.toUpperCase()
              ),

          cm,

          inches: cm / 2.54,
        },
      ];
    }
  );
}

// --------------------------------------------------
// FIND CATEGORY REFERENCE SIZE
// --------------------------------------------------

function getReferenceMeasurements(
  category: string,
  size: string
) {
  const kind =
    getReferenceKind(category);

  const key = size
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '');

  const normalized =
    key === '2XL' ? 'XXL' : key;

  if (!kind || kind === 'cap') {
    return [];
  }

  const row =
    referenceCharts[kind][normalized];

  if (!row) {
    return [];
  }

  return getMeasurements(
    {
      [size]: {
        chest_width: row[0] * 2.54,

        body_length: row[1] * 2.54,
      },
    },

    size
  );
}

// --------------------------------------------------
// SIZE DISPLAY LABELS
// --------------------------------------------------

function getSizeLabel(size: string) {
  const labels: Record<string, string> = {
    XS: 'Extra Small',

    S: 'Small',

    M: 'Medium',

    L: 'Large',

    XL: 'Extra Large',

    XXL: 'Double Extra Large',

    '2XL': 'Double Extra Large',
  };

  const fullName =
    labels[size.toUpperCase()];

  return fullName
    ? `${size} (${fullName})`
    : size;
}

function displayMeasurement(
  value: number
) {
  return value.toLocaleString(
    'en-US',

    {
      maximumFractionDigits: 1,
    }
  );
}

// --------------------------------------------------
// PRODUCT DETAIL PAGE
// --------------------------------------------------

export default function ProductDetailClient({
  product,
}: Props) {

  const availableColors =
    product.colors || [];

  const availableSizes =
    product.sizes || [];

  const [selectedColor, setColor] =
    useState(availableColors[0] || '');

  const [selectedSize, setSize] =
    useState(availableSizes[0] || '');

  const [showSizeGuide, setShowSizeGuide] =
    useState(false);

  const [showCheckout, setShowCheckout] =
    useState(false);

  const [copied, setCopied] =
    useState(false);

  const [cartFeedback, setCartFeedback] =
    useState<{
      success: boolean;
      message: string;
    } | null>(null);

  const sizeGuideId = useId();

  // --------------------------------------------------
  // SELECTED PRODUCT OPTIONS
  // --------------------------------------------------

  const color =
    availableColors.includes(selectedColor)
      ? selectedColor
      : availableColors[0] || '';

  const size =
    availableSizes.includes(selectedSize)
      ? selectedSize
      : availableSizes[0] || '';

  const selectedImage =
    (color && product.color_images?.[color]) ||
    product.image_url;

  // --------------------------------------------------
  // PRODUCT SIZE MEASUREMENTS
  // --------------------------------------------------

  const verifiedMeasurements =
    getMeasurements(
      product.size_measurements,
      size
    );

  const measurements =
    verifiedMeasurements.length > 0
      ? verifiedMeasurements

      : getReferenceMeasurements(
          product.category,
          size
        );

  const isReference =
    !verifiedMeasurements.length &&
    measurements.length > 0;

  const isCapReference =
    !verifiedMeasurements.length &&
    getReferenceKind(product.category) === 'cap' &&
    /^(one[ -]?size|os|osfa)$/i.test(size.trim());

  // --------------------------------------------------
  // PREPARE CHECKOUT SELECTIONS
  // --------------------------------------------------

  const checkoutProduct: StoreProduct = {
    ...product,

    colors:
      selectedFirst(
        availableColors,
        color
      ),

    sizes:
      selectedFirst(
        availableSizes,
        size
      ),
  };

  // --------------------------------------------------
  // SHARE PRODUCT
  // --------------------------------------------------

  const handleShare = async () => {
    const shareUrl = window.location.href;

    try {
      if (navigator.share) {
        await navigator.share({
          title: product.title,

          text:
            product.description ||
            'Support ELI7 Foundation.',

          url: shareUrl,
        });

      } else {
        await navigator.clipboard.writeText(
          shareUrl
        );

        setCopied(true);

        window.setTimeout(
          () => setCopied(false),
          2000
        );
      }

    } catch (error) {
      if (
        error instanceof Error &&
        error.name !== 'AbortError'
      ) {
        try {
          await navigator.clipboard.writeText(
            shareUrl
          );

          setCopied(true);

          window.setTimeout(
            () => setCopied(false),
            2000
          );

        } catch {
          console.error(
            'Unable to share or copy product link.'
          );
        }
      }
    }
  };

  return (
    <main className="max-w-6xl mx-auto px-4 py-10 pb-20">

      {/* NAVIGATION */}

      <div className="flex items-center justify-between flex-wrap gap-3 mb-8">

        <Link
          href="/store"

          className="inline-flex items-center gap-2 text-sm font-bold text-[#293241] hover:text-[#008066]"
        >

          <ArrowLeft className="w-4 h-4" />

          Back to Store

        </Link>

        <CartButton />

      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 items-start gap-7 md:gap-10">

        {/* ========================================== */}
        {/* PRODUCT IMAGE AND COLOUR OPTIONS */}
        {/* ========================================== */}

        <div className="border-2 border-black shadow-[6px_6px_0px_#000000] bg-white overflow-hidden">

          <div className="aspect-square relative">

            {selectedImage ? (

              <Image
                key={selectedImage}
                src={selectedImage}

                alt={`${product.title}${
                  color ? ` - ${color}` : ''
                }`}

                fill
                priority
                unoptimized

                sizes="(max-width: 767px) 100vw, 50vw"

                className="object-cover"
              />

            ) : (

              <div className="absolute inset-0 flex items-center justify-center bg-[#F4F1EA]">

                <ShoppingBag className="w-12 h-12 text-[#293241]/30" />

              </div>

            )}

          </div>

          {/* COLOUR SWITCHING */}

          {availableColors.length > 0 && (
            <div className="border-t-2 border-black bg-[#F4F1EA] p-4 sm:p-5 space-y-3">

              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">

                <h2 className="text-sm font-extrabold uppercase text-[#293241]">

                  Available Colours

                </h2>

                <p
                  aria-live="polite"

                  className="text-xs font-bold text-[#008066]"
                >

                  {color}

                </p>

              </div>

              <div
                role="group"
                aria-label="Select product colour"

                className="flex flex-wrap gap-x-4 gap-y-3"
              >

                {availableColors.map((itemColor) => {
                  const selected =
                    color === itemColor;

                  return (
                    <button
                      key={itemColor}
                      type="button"

                      onClick={() =>
                        setColor(itemColor)
                      }

                      aria-label={`Select ${itemColor}`}

                      aria-pressed={selected}

                      className="flex flex-col items-center gap-1.5 min-w-[48px] py-1 transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#008066] focus-visible:outline-offset-2"
                    >

                      <span
                        className={`w-9 h-9 rounded-full border-2 border-black ${
                          selected
                            ? 'ring-2 ring-[#008066] ring-offset-2 ring-offset-[#F4F1EA]'
                            : ''
                        }`}

                        style={{
                          backgroundColor:
                            getColorHex(itemColor),
                        }}
                      />

                      <span
                        className={`text-xs font-semibold ${
                          selected
                            ? 'text-[#008066]'
                            : 'text-[#293241]'
                        }`}
                      >

                        {itemColor}

                      </span>

                    </button>
                  );
                })}

              </div>

            </div>
          )}

        </div>

        {/* ========================================== */}
        {/* PRODUCT INFORMATION */}
        {/* ========================================== */}

        <div className="flex flex-col gap-6">

          <div>

            <span className="inline-block bg-[#C62828] text-white text-xs font-bold uppercase px-3 py-2 border border-black mb-4">

              {product.category.replace(/-/g, ' ')}

            </span>

            <h1 className="text-3xl md:text-4xl font-extrabold text-[#293241]">

              {product.title}

            </h1>

            <p className="text-2xl font-extrabold text-[#008066] mt-4">

              ₦{Number(
                product.price
              ).toLocaleString('en-NG')}

            </p>

          </div>

          {/* PRODUCT DESCRIPTION */}

          <div className="border-t-2 border-black pt-5">

            <h2 className="font-extrabold text-[#293241] mb-2">

              About this product

            </h2>

            <p className="text-gray-700 leading-relaxed whitespace-pre-line">

              {product.description ||
                'Support our community initiatives with this purchase.'}

            </p>

          </div>

          {/* ======================================== */}
          {/* SIZE SELECTION */}
          {/* ======================================== */}

          {availableSizes.length > 0 && (
            <div className="space-y-3">

              <div className="flex flex-wrap items-center justify-between gap-2">

                <h2 className="text-sm font-extrabold uppercase text-[#293241]">

                  Available Sizes

                </h2>

                <span className="text-xs font-semibold text-[#008066]">

                  Selected: {getSizeLabel(size)}

                </span>

              </div>

              <div
                role="group"

                aria-label="Select product size"

                className="flex flex-wrap gap-2"
              >

                {availableSizes.map((itemSize) => (
                  <button
                    key={itemSize}

                    type="button"

                    onClick={() => {
                      setSize(itemSize);

                      setShowSizeGuide(true);
                    }}

                    aria-pressed={size === itemSize}

                    aria-label={`Select size ${
                      getSizeLabel(itemSize)
                    }`}

                    className={`min-h-[44px] px-4 py-2 border-2 border-black text-sm font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#008066] focus-visible:outline-offset-2 ${
                      size === itemSize
                        ? 'bg-[#008066] text-white shadow-[2px_2px_0px_#000000]'
                        : 'bg-[#F4F1EA] text-[#293241] hover:bg-white'
                    }`}
                  >

                    {itemSize}

                  </button>
                ))}

              </div>

              {/* ==================================== */}
              {/* EXPANDABLE SIZE GUIDE */}
              {/* ==================================== */}

              <div className="bg-[#FFFFFE] border-2 border-black">

                <button
                  type="button"

                  aria-expanded={showSizeGuide}

                  aria-controls={sizeGuideId}

                  onClick={() =>
                    setShowSizeGuide(
                      (previous) => !previous
                    )
                  }

                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left font-bold text-sm text-[#293241] hover:bg-[#F4F1EA] transition-colors"
                >

                  <span>

                    Size guide — {getSizeLabel(size)}

                  </span>

                  <ChevronDown
                    className={`w-4 h-4 text-[#008066] shrink-0 transition-transform ${
                      showSizeGuide
                        ? 'rotate-180'
                        : ''
                    }`}
                  />

                </button>

                <div
                  id={sizeGuideId}

                  hidden={!showSizeGuide}

                  className="border-t border-black/20 px-4 pb-4 pt-3 text-sm"
                >

                  {measurements.length > 0 ? (
                    <>

                      {/* GARMENT MEASUREMENT GUIDE */}

                      {isReference && (
                        <p className="text-xs font-bold text-[#008066] mb-2">

                          Reference measurements — adult classic fit

                        </p>
                      )}

                      <div className="overflow-x-auto">

                        <table className="w-full text-left border-collapse text-xs sm:text-sm">

                          <thead>

                            <tr className="border-b border-black/30 text-[#293241]">

                              <th
                                scope="col"

                                className="font-bold py-2 pr-3"
                              >

                                Measurement

                              </th>

                              <th
                                scope="col"

                                className="text-right font-bold py-2 px-2"
                              >

                                cm

                              </th>

                              <th
                                scope="col"

                                className="text-right font-bold py-2 pl-2"
                              >

                                in

                              </th>

                            </tr>

                          </thead>

                          <tbody>

                            {measurements.map((measurement) => (
                              <tr
                                key={measurement.key}

                                className="border-b border-black/10 last:border-0"
                              >

                                <th
                                  scope="row"

                                  className="py-2 pr-3 font-medium text-[#293241]"
                                >

                                  {measurement.label}

                                </th>

                                <td className="py-2 px-2 text-right tabular-nums text-[#293241]">

                                  {displayMeasurement(
                                    measurement.cm
                                  )}

                                </td>

                                <td className="py-2 pl-2 text-right tabular-nums text-[#293241]">

                                  {displayMeasurement(
                                    measurement.inches
                                  )}

                                </td>

                              </tr>
                            ))}

                          </tbody>

                        </table>

                      </div>

                      <p className="text-xs text-gray-600 mt-3 leading-relaxed">

                        {isReference
                          ? 'This is a general manufacturer reference, not verified measurements of this ELI7 product. Compare against a garment that fits you and confirm the fit before ordering.'

                          : 'Check these product measurements against a similar garment that fits you. Width measurements marked “laid flat” are not circumferences.'}

                        {isReference && (

                          <Link
                            href="/contact"

                            className="ml-1 font-bold text-[#008066] underline"
                          >

                            Confirm your fit.

                          </Link>

                        )}

                      </p>

                    </>

                  ) : isCapReference ? (

                    <>

                      {/* FACE CAP SIZE GUIDE */}

                      <p className="text-xs font-bold text-[#008066] mb-2">

                        Adult head circumference reference

                      </p>

                      <div className="overflow-x-auto">

                        <table className="w-full text-left border-collapse text-xs sm:text-sm">

                          <thead>

                            <tr className="border-b border-black/30">

                              <th className="py-2">

                                Adult size

                              </th>

                              <th className="text-right py-2">

                                cm

                              </th>

                              <th className="text-right py-2">

                                in

                              </th>

                            </tr>

                          </thead>

                          <tbody>

                            {capReferenceSizes.map((row) => (
                              <tr
                                key={row.name}

                                className="border-b border-black/10 last:border-0"
                              >

                                <th
                                  scope="row"

                                  className="font-medium py-2"
                                >

                                  {row.name}

                                </th>

                                <td className="text-right py-2">

                                  {row.low}–{row.high}

                                </td>

                                <td className="text-right py-2">

                                  {displayMeasurement(
                                    row.low / 2.54
                                  )}

                                  –

                                  {displayMeasurement(
                                    row.high / 2.54
                                  )}

                                </td>

                              </tr>
                            ))}

                          </tbody>

                        </table>

                      </div>

                      <p className="text-xs text-gray-600 mt-3">

                        Measure around your head just above your
                        eyebrows. These examples do not establish
                        the actual fit range of this One Size cap.{' '}

                        <Link
                          href="/contact"

                          className="font-bold text-[#008066] underline"
                        >

                          Confirm the fit.

                        </Link>

                      </p>

                    </>

                  ) : (

                    /* UNSUPPORTED PRODUCT CATEGORY */

                    <p className="text-xs sm:text-sm text-[#293241]/80 leading-relaxed">

                      The exact measurements for {size} have not yet
                      been provided. Clothing sizes can vary between
                      manufacturers.

                      <Link
                        href="/contact"

                        className="ml-1 font-bold text-[#008066] underline underline-offset-2"
                      >

                        Contact us to confirm the fit.

                      </Link>

                    </p>

                  )}

                </div>

              </div>

            </div>
          )}

          {/* ======================================== */}
          {/* PRODUCT ACTIONS */}
          {/* ======================================== */}

          <div className="flex flex-wrap gap-4 pt-4">

            {/* ADD TO CART */}

            <button
              type="button"

              onClick={() =>
                setCartFeedback(
                  addToCart(
                    product,
                    size,
                    color
                  )
                )
              }

              disabled={
                !availableColors.length ||
                !availableSizes.length ||
                !product.is_available
              }

              className="flex-1 min-w-[145px] inline-flex justify-center items-center gap-2 bg-[#008066] text-white font-bold uppercase px-4 py-4 border-2 border-black shadow-[4px_4px_0px_#000000] hover:bg-[#293241] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >

              <ShoppingCart className="w-5 h-5" />

              Add to Cart

            </button>

            {/* BOOK ORDER */}

            <button
              type="button"

              onClick={() =>
                setShowCheckout(true)
              }

              disabled={
                !availableColors.length ||
                !availableSizes.length
              }

              className="flex-1 min-w-[145px] inline-flex justify-center items-center gap-2 bg-[#F4F1EA] text-[#293241] font-bold uppercase px-4 py-4 border-2 border-black shadow-[4px_4px_0px_#000000] hover:bg-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >

              <ShoppingBag className="w-5 h-5" />

              Book Order

            </button>

            {/* SHARE PRODUCT */}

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

              {copied
                ? 'Link Copied'
                : 'Share'}

            </button>

          </div>

          {/* CART NOTIFICATION */}

          {cartFeedback && (
            <div
              role="status"

              className={`flex flex-wrap items-center justify-between gap-2 text-sm font-bold ${
                cartFeedback.success
                  ? 'text-[#008066]'
                  : 'text-[#C62828]'
              }`}
            >

              <span>

                {cartFeedback.message}

              </span>

              {cartFeedback.success && (
                <Link
                  className="underline underline-offset-2"

                  href="/store/cart"
                >

                  View cart

                </Link>
              )}

            </div>
          )}

          {/* FOUNDATION IMPACT MESSAGE */}

          <div className="bg-[#F4F1EA] border-2 border-black p-4 text-sm text-[#293241]">

            ❤️ Every purchase supports ELI7 Foundation's
            community outreach initiatives. 100% of proceeds
            go towards community outreach.

          </div>

        </div>

      </div>

      {/* CHECKOUT MODAL */}

      {showCheckout && (
        <CheckoutModal
          product={checkoutProduct}
          onClose={() => setShowCheckout(false)}
        />
      )}

    </main>
  );
}