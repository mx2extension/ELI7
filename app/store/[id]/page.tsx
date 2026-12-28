import type { Metadata } from 'next';
import { cache } from 'react';
import { notFound } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';

import ProductDetailClient from './ProductDetailClient';

import StoreFloatingActions from '@/components/store/StoreFloatingActions';

import type { StoreProduct } from '@/types';

export const dynamic = 'force-dynamic';

const BASE_URL = 'https://eli7foundation.org';
const DEFAULT_IMAGE = `${BASE_URL}/logo.png`;

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// --------------------------------------------------
// FETCH INDIVIDUAL PRODUCT
// --------------------------------------------------

const getProduct = cache(
  async (id: string): Promise<StoreProduct | null> => {
    const { data, error } = await supabase
      .from('store_products')
      .select('*')
      .eq('id', id)
      .eq('is_available', true)
      .maybeSingle();

    if (error) {
      console.error('Product fetch error:', error);

      return null;
    }

    return data as StoreProduct | null;
  }
);

// --------------------------------------------------
// SOCIAL SHARING IMAGE
// --------------------------------------------------

function getSocialImage(
  imageUrl?: string | null
): string {
  if (!imageUrl?.trim()) {
    return DEFAULT_IMAGE;
  }

  try {
    const url = new URL(
      imageUrl.trim(),
      BASE_URL
    );

    if (!['http:', 'https:'].includes(url.protocol)) {
      return DEFAULT_IMAGE;
    }

    // Optimize Cloudinary images for social sharing.

    if (
      url.hostname === 'res.cloudinary.com' &&
      url.pathname.includes('/image/upload/')
    ) {
      url.pathname = url.pathname.replace(
        '/image/upload/',
        '/image/upload/f_jpg,q_auto,w_1200,h_630,c_pad,b_auto/'
      );
    }

    return url.toString();

  } catch {
    return DEFAULT_IMAGE;
  }
}

// --------------------------------------------------
// GET PRODUCT COVER IMAGE
// --------------------------------------------------

function getProductImage(
  product: StoreProduct
): string {
  const firstColorImage = product.colors
    ?.map((color) => product.color_images?.[color])
    .find((image) => Boolean(image?.trim()));

  const candidates = [
    firstColorImage,
    product.image_url,
    ...Object.values(product.color_images || {}),
  ];

  for (const candidate of candidates) {
    const image = getSocialImage(candidate);

    if (image !== DEFAULT_IMAGE) {
      return image;
    }
  }

  return DEFAULT_IMAGE;
}

// --------------------------------------------------
// PAGE PROPERTIES
// --------------------------------------------------

type Props = {
  params: Promise<{ id: string }>;
};

// --------------------------------------------------
// DYNAMIC SEO AND SOCIAL SHARING METADATA
// --------------------------------------------------

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { id } = await params;

  const product = await getProduct(id);

  if (!product) {
    return {
      title: 'Product Not Found',

      description:
        'This product is currently unavailable.',

      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const title = product.title;

  const fallbackDescription =
    `Support ELI7 Foundation's community outreach through ${product.title}. Every purchase supports our humanitarian and inclusive development initiatives.`;

  const description =
    (product.description || fallbackDescription)
      .replace(/<[^>]*>/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 200) || fallbackDescription;

  const productUrl = `${BASE_URL}/store/${encodeURIComponent(
    product.id
  )}`;

  const image = getProductImage(product);

  const imageAlt =
    image === DEFAULT_IMAGE
      ? 'ELI7 Foundation Logo'
      : product.title;

  const isOptimizedCloudinaryImage = image.includes(
    '/image/upload/f_jpg,q_auto,w_1200,h_630,c_pad,b_auto/'
  );

  return {
    title: `${title} | Support Store`,

    description,

    alternates: {
      canonical: productUrl,
    },

    authors: [
      {
        name: 'ELI7 Foundation',
      },
    ],

    creator: 'ELI7 Foundation',

    publisher: 'ELI7 Foundation',

    robots: {
      index: true,
      follow: true,

      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },

    openGraph: {
      type: 'website',

      locale: 'en_NG',

      url: productUrl,

      siteName: 'ELI7 Foundation',

      title,

      description,

      images: [
        {
          url: image,

          secureUrl: image.startsWith('https:')
            ? image
            : undefined,

          alt: imageAlt,

          ...(isOptimizedCloudinaryImage
            ? {
                width: 1200,
                height: 630,
                type: 'image/jpeg',
              }
            : {}),
        },
      ],
    },

    twitter: {
      card: 'summary_large_image',

      title,

      description,

      images: [
        {
          url: image,
          alt: imageAlt,
        },
      ],
    },
  };
}

// --------------------------------------------------
// PRODUCT DETAIL PAGE
// --------------------------------------------------

export default async function ProductPage({
  params,
}: Props) {
  const { id } = await params;

  const product = await getProduct(id);

  if (!product) {
    notFound();
  }

  return (
    <>
      <ProductDetailClient product={product} />

      {/* FLOATING CART, TRACK ORDER AND WHATSAPP */}

      <StoreFloatingActions />
    </>
  );
}