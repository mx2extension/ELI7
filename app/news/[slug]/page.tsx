import type { Metadata } from 'next';
import { createClient } from '@supabase/supabase-js';
import NewsDetailClient from './NewsDetailClient';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

type Props = {
  params: Promise<{ slug: string }>;
};

function normalizePreviewImage(rawUrl: string | null | undefined, siteUrl: string) {
  if (!rawUrl) {
    return `${siteUrl}/og-default.png`;
  }

  let url = rawUrl.startsWith('http')
    ? rawUrl
    : `${siteUrl}${rawUrl.startsWith('/') ? '' : '/'}${rawUrl}`;

  // Convert Cloudinary links to lightweight JPEG so WhatsApp and X never drop the preview
  if (url.includes('res.cloudinary.com') && url.includes('/upload/')) {
    url = url.replace('/upload/', '/upload/f_jpg,q_auto,w_1200/');
  }

  return url;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || 'https://www.eli7foundation.org';

  const { data: article } = await supabase
    .from('news')
    .select('title, excerpt, image_url, created_at')
    .eq('slug', slug)
    .single();

  if (!article) {
    return {
      title: 'Article Not Found',
    };
  }

  const previewImage = normalizePreviewImage(article.image_url, siteUrl);
  const cleanDescription =
    article.excerpt?.replace(/\s+/g, ' ').trim().slice(0, 160) ||
    'Read the latest update and press release.';

  return {
    title: article.title,
    description: cleanDescription,
    openGraph: {
      title: article.title,
      description: cleanDescription,
      url: `${siteUrl}/news/${slug}`,
      type: 'article',
      publishedTime: article.created_at,
      images: [
        {
          url: previewImage,
          width: 1200,
          height: 630,
          alt: article.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: article.title,
      description: cleanDescription,
      images: [previewImage],
    },
  };
}

export default async function NewsDetailPage({ params }: Props) {
  const { slug } = await params;
  return <NewsDetailClient slug={slug} />;
}