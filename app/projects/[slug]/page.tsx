import type { Metadata } from 'next';
import { createClient } from '@supabase/supabase-js';
import ProjectDetailClient from './ProjectDetailClient';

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

  // Optimize Cloudinary URLs so WhatsApp and social crawlers don't reject heavy or AVIF files
  if (url.includes('res.cloudinary.com') && url.includes('/upload/')) {
    url = url.replace('/upload/', '/upload/f_jpg,q_auto,w_1200/');
  }

  return url;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || 'https://www.eli7foundation.org';

  const { data: project } = await supabase
    .from('projects')
    .select('id, title, description, image_url, gallery_urls')
    .eq('slug', slug)
    .single();

  if (!project) {
    return {
      title: 'Project Not Found',
    };
  }

  const { data: schools } = await supabase
    .from('project_schools')
    .select('id')
    .eq('project_id', project.id);

  const hasSchools = Boolean(schools && schools.length > 0);

  const candidateImage = !hasSchools
    ? project.image_url ||
      (Array.isArray(project.gallery_urls) && project.gallery_urls.length > 0
        ? project.gallery_urls[0]
        : null)
    : project.image_url || null;

  const previewImage = normalizePreviewImage(candidateImage, siteUrl);
  const cleanDescription =
    project.description?.replace(/\s+/g, ' ').trim().slice(0, 160) ||
    'Explore project updates and community impact.';

  return {
    title: project.title,
    description: cleanDescription,
    openGraph: {
      title: project.title,
      description: cleanDescription,
      url: `${siteUrl}/projects/${slug}`,
      type: 'article',
      images: [
        {
          url: previewImage,
          width: 1200,
          height: 630,
          alt: project.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: project.title,
      description: cleanDescription,
      images: [previewImage],
    },
  };
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  return <ProjectDetailClient />;
}