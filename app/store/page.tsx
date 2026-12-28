import type { Metadata } from 'next';
import { createClient } from '@supabase/supabase-js';
import type { StoreProduct } from '@/types';

import StorePageClient from './StorePageClient';

import StoreFloatingActions from '@/components/store/StoreFloatingActions';

export const dynamic = 'force-dynamic';

const BASE_URL = 'https://eli7foundation.org';
const DEFAULT_IMAGE = `${BASE_URL}/logo.png`;

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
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
// FETCH AVAILABLE PRODUCTS
// --------------------------------------------------

async function getAvailableProducts(): Promise<
  StoreProduct[]
> {
  const { data, error } = await supabase
    .from('store_products')
    .select('*')
    .eq('is_available', true)
    .order('created_at', {
      ascending: false,
    });

  if (error) {
    console.error(
      'Store metadata fetch error:',
      error
    );

    return [];
  }

  return (data || []) as StoreProduct[];
}

// --------------------------------------------------
// DYNAMIC SEO AND SOCIAL SHARING METADATA
// --------------------------------------------------

export async function generateMetadata(): Promise<Metadata> {
  const products = await getAvailableProducts();

  // Select the newest available product
  // with a usable image.

  const coverProduct = products.find(
    (product) =>
      getProductImage(product) !== DEFAULT_IMAGE
  );

  const image = coverProduct
    ? getProductImage(coverProduct)
    : DEFAULT_IMAGE;

  const title = 'Support Store';

  const description =
    'Support the cause with ELI7 Foundation and Arrayed Like None. Discover meaningful, limited-edition merchandise with verifiable serialized QR codes. 100% of proceeds support community outreach, persons with disabilities, menstrual health initiatives and inclusive development across Nigeria.';

  const url = `${BASE_URL}/store`;

  const imageAlt =
    coverProduct?.title ||
    'ELI7 Foundation Support Store';

  const isOptimizedCloudinaryImage = image.includes(
    '/image/upload/f_jpg,q_auto,w_1200,h_630,c_pad,b_auto/'
  );

  return {
    title,
    description,

    alternates: {
      canonical: url,
    },

    authors: [
      {
        name: 'ELI7 Foundation',
      },
    ],

    creator: 'ELI7 Foundation',
    publisher: 'ELI7 Foundation',

    openGraph: {
      type: 'website',
      locale: 'en_NG',

      title: `${title} | ELI7 Foundation`,

      description,
      url,

      siteName: 'ELI7 Foundation',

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

      title: `${title} | ELI7 Foundation`,

      description,

      images: [
        {
          url: image,
          alt: imageAlt,
        },
      ],
    },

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
  };
}

// --------------------------------------------------
// STORE PAGE
// --------------------------------------------------

export default function StorePage() {
  return (
    <>
      <StorePageClient />

      {/* FLOATING CART, TRACK ORDER AND WHATSAPP */}

      <StoreFloatingActions />
    </>
  );
}