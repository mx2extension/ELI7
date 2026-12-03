
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import ProductDetailClient from './ProductDetailClient';
import type { StoreProduct } from '@/types';

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  'https://www.eli7foundation.org';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

async function getProduct(id: string): Promise<StoreProduct | null> {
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

function getProductImage(product: StoreProduct) {
  const firstColorImage = product.colors
    ?.map((color) => product.color_images?.[color])
    .find((image) => Boolean(image));

  let imageUrl = firstColorImage || product.image_url;

  if (!imageUrl) {
    return `${siteUrl}/og-default.png`;
  }

  if (
    !imageUrl.startsWith('http://') &&
    !imageUrl.startsWith('https://')
  ) {
    imageUrl = `${siteUrl}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
  }

  if (
    imageUrl.includes('res.cloudinary.com') &&
    imageUrl.includes('/upload/')
  ) {
    imageUrl = imageUrl.replace(
      '/upload/',
      '/upload/f_jpg,q_auto,w_1200/'
    );
  }

  return imageUrl;
}

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    return {
      title: 'Product Not Found | ELI7 Foundation',
      description: 'This product is currently unavailable.',
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const description =
    product.description?.trim().slice(0, 160) ||
    `Support ELI7 Foundation's community outreach through ${product.title}.`;

  const productUrl = `${siteUrl}/store/${product.id}`;
  const imageUrl = getProductImage(product);

  return {
    title: `${product.title} | ELI7 Foundation Support Store`,
    description,

    alternates: {
      canonical: productUrl,
    },

    openGraph: {
      type: 'website',
      locale: 'en_NG',
      url: productUrl,
      siteName: 'ELI7 Foundation',
      title: product.title,
      description,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: product.title,
        },
      ],
    },

    twitter: {
      card: 'summary_large_image',
      title: product.title,
      description,
      images: [imageUrl],
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    notFound();
  }

  return <ProductDetailClient product={product} />;
}
