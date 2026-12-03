
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import StoryDetailClient from './StoryDetailClient';

interface Story {
  id: string;
  title: string;
  slug: string;
  story_text: string;
  beneficiary_name?: string | null;
  location?: string | null;
  image_url?: string | null;
  avatar?: string | null;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  published_at?: string | null;
}

type Props = {
  params: Promise<{ slug: string }>;
};

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || 'https://eli7foundation.org';

function getAbsoluteImageUrl(imageUrl?: string | null) {
  if (!imageUrl) {
    return `${siteUrl}/og-default.png`;
  }

  let url =
    imageUrl.startsWith('http://') ||
    imageUrl.startsWith('https://')
      ? imageUrl
      : `${siteUrl}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;

  // Optimize Cloudinary images for social media previews.
  // Convert to JPEG, optimize quality and resize to 1200px.
  if (
    url.includes('res.cloudinary.com') &&
    url.includes('/upload/')
  ) {
    url = url.replace(
      '/upload/',
      '/upload/f_jpg,q_auto,w_1200/'
    );
  }

  return url;
}

async function getStory(slug: string): Promise<Story | null> {
  const { data, error } = await supabase
    .from('impact_stories')
    .select(
      'id, title, slug, story_text, beneficiary_name, location, image_url, avatar, status, created_at, published_at'
    )
    .eq('slug', slug)
    .eq('status', 'approved')
    .maybeSingle();

  if (error) {
    console.error('Story fetch error:', error);
    return null;
  }

  return data as Story | null;
}

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params;
  const story = await getStory(slug);

  if (!story) {
    return {
      title: 'Story Not Found',
      description: 'This story is no longer available.',
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const description = story.story_text
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 160);

  // Use the uploaded story photograph for social sharing.
  // Generated DiceBear avatars are not used as sharing images.
  const previewImage = getAbsoluteImageUrl(story.image_url);

  const storyUrl = `${siteUrl}/stories/${story.slug}`;

  return {
    title: story.title,
    description,

    alternates: {
      canonical: storyUrl,
    },

    openGraph: {
      type: 'article',
      locale: 'en_NG',
      url: storyUrl,
      title: story.title,
      description,
      siteName: 'ELI7 Foundation',
      publishedTime: story.published_at || story.created_at,

      images: [
        {
          url: previewImage,
          width: 1200,
          height: 630,
          alt: story.title,
        },
      ],
    },

    twitter: {
      card: 'summary_large_image',
      title: story.title,
      description,
      images: [previewImage],
    },
  };
}

export default async function StoryPage({ params }: Props) {
  const { slug } = await params;
  const story = await getStory(slug);

  if (!story) {
    notFound();
  }

  return <StoryDetailClient story={story} />;
}
