import type { Metadata } from 'next';
import { cache } from 'react';
import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';

import type {
  ExtendedProgram,
  ProgramVideo,
  ProgramSession,
  ProgramResource,
  ProgramImage,
} from '@/types/programs';

import ProgramClient from './ProgramClient';

export const dynamic = 'force-dynamic';

const BASE_URL = 'https://eli7foundation.org';
const DEFAULT_IMAGE = `${BASE_URL}/logo.png`;

interface Props {
  params: Promise<{ slug: string }>;
}

// --------------------------------------------------
// SOCIAL SHARING IMAGE
// --------------------------------------------------

function getSocialImage(imageUrl?: string | null): string {
  if (!imageUrl?.trim()) {
    return DEFAULT_IMAGE;
  }

  try {
    const url = new URL(imageUrl.trim(), BASE_URL);

    if (!['http:', 'https:'].includes(url.protocol)) {
      return DEFAULT_IMAGE;
    }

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
// FETCH PROGRAM
// --------------------------------------------------

const getProgram = cache(async (slug: string) => {
  const { data, error } = await supabase
    .from('programs')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle();

  if (error) {
    console.error('Programme fetch error:', error);
    throw new Error('Unable to load programme.');
  }

  return data as ExtendedProgram | null;
});

// --------------------------------------------------
// DYNAMIC SEO AND SOCIAL SHARING METADATA
// --------------------------------------------------

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params;

  const program = await getProgram(slug);

  if (!program) {
    return {
      title: 'Programme Not Found',
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const title = program.title;

  const description = (
    program.short_description ||
    program.description ||
    'Explore this programme from ELI7 Foundation.'
  )
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 200);

  const url = `${BASE_URL}/programs/${encodeURIComponent(
    program.slug
  )}`;

  const image = getSocialImage(program.hero_image);

  const imageAlt =
    program.hero_image_alt || program.title;

  const isOptimizedCloudinaryImage =
    image.includes(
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

    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    },

    openGraph: {
      type: 'website',
      locale: 'en_NG',
      url,
      title,
      description,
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
// PROGRAM DETAIL PAGE
// --------------------------------------------------

export default async function ProgramDetailPage({
  params,
}: Props) {
  const { slug } = await params;

  const program = await getProgram(slug);

  if (!program) {
    notFound();
  }

  const [
    videosResult,
    sessionsResult,
    resourcesResult,
    imagesResult,
  ] = await Promise.all([

    // VIDEOS — NEWEST FIRST

    supabase
      .from('program_videos')
      .select('*')
      .eq('program_id', program.id)
      .eq('is_published', true)
      .order('created_at', {
        ascending: false,
        nullsFirst: false,
      }),

    // SESSIONS — NEWEST FIRST

    supabase
      .from('program_sessions')
      .select('*')
      .eq('program_id', program.id)
      .eq('is_published', true)
      .order('created_at', {
        ascending: false,
        nullsFirst: false,
      }),

    // RESOURCES — NEWEST FIRST

    supabase
      .from('program_resources')
      .select('*')
      .eq('program_id', program.id)
      .eq('is_published', true)
      .order('created_at', {
        ascending: false,
        nullsFirst: false,
      }),

    // GALLERY IMAGES — NEWEST FIRST

    supabase
      .from('program_images')
      .select('*')
      .eq('program_id', program.id)
      .eq('is_published', true)
      .order('created_at', {
        ascending: false,
        nullsFirst: false,
      }),

  ]);

  const errors = [
    videosResult.error,
    sessionsResult.error,
    resourcesResult.error,
    imagesResult.error,
  ].filter(Boolean);

  if (errors.length) {
    console.error('Programme content errors:', errors);
  }

  return (
    <ProgramClient
      program={program}
      videos={(videosResult.data || []) as ProgramVideo[]}
      sessions={(sessionsResult.data || []) as ProgramSession[]}
      resources={(resourcesResult.data || []) as ProgramResource[]}
      images={(imagesResult.data || []) as ProgramImage[]}
      contentError={errors.length > 0}
    />
  );
}