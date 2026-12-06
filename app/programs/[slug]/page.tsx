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

const BASE_URL = 'https://www.eli7foundation.org';

interface Props {
  params: Promise<{ slug: string }>;
}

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

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params;
  const program = await getProgram(slug);

  if (!program) {
    return {
      title: 'Programme Not Found',
    };
  }

  const description =
    program.short_description || program.description;

  const url = `${BASE_URL}/programs/${program.slug}`;

  const images = program.hero_image
    ? [{
        url: program.hero_image,
        alt: program.hero_image_alt || program.title,
      }]
    : undefined;

  return {
    title: program.title,
    description,

    alternates: {
      canonical: url,
    },

    openGraph: {
      title: program.title,
      description,
      url,
      siteName: 'ELI7 Foundation',
      type: 'website',
      images,
    },

    twitter: {
      card: 'summary_large_image',
      title: program.title,
      description,
      images: program.hero_image
        ? [program.hero_image]
        : undefined,
    },
  };
}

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

    supabase
      .from('program_videos')
      .select('*')
      .eq('program_id', program.id)
      .eq('is_published', true)
      .order('sort_order', { ascending: true }),

    supabase
      .from('program_sessions')
      .select('*')
      .eq('program_id', program.id)
      .eq('is_published', true)
      .order('sort_order', { ascending: true })
      .order('starts_at', { ascending: true }),

    supabase
      .from('program_resources')
      .select('*')
      .eq('program_id', program.id)
      .eq('is_published', true)
      .order('sort_order', { ascending: true }),

    supabase
      .from('program_images')
      .select('*')
      .eq('program_id', program.id)
      .eq('is_published', true)
      .order('sort_order', { ascending: true }),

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