import type { Metadata } from 'next';
import { createClient } from '@supabase/supabase-js';
import ProjectDetailClient from './ProjectDetailClient';

export const dynamic = 'force-dynamic';

const BASE_URL = 'https://eli7foundation.org';
const DEFAULT_IMAGE = `${BASE_URL}/logo.png`;

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// --------------------------------------------------
// PAGE PROPERTIES
// --------------------------------------------------

type Props = {
  params: Promise<{ slug: string }>;
};

interface ProjectPreview {
  id: string;
  title: string;
  slug: string;
  description?: string | null;
  image_url?: string | null;
  gallery_urls?: string[] | null;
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
// FETCH INDIVIDUAL PROJECT
// --------------------------------------------------

async function getProject(
  slug: string
): Promise<ProjectPreview | null> {
  const { data, error } = await supabase
    .from('projects')
    .select(
      'id, title, slug, description, image_url, gallery_urls'
    )
    .eq('slug', slug)
    .maybeSingle();

  if (error) {
    console.error('Project metadata fetch error:', error);
    return null;
  }

  return data as ProjectPreview | null;
}

// --------------------------------------------------
// CHECK IF PROJECT HAS PARTICIPATING SCHOOLS
// --------------------------------------------------

async function getHasSchools(
  projectId: string
): Promise<boolean | null> {
  const { data, error } = await supabase
    .from('project_schools')
    .select('id')
    .eq('project_id', projectId)
    .limit(1);

  if (error) {
    console.error('Project schools metadata error:', error);
    return null;
  }

  return Boolean(data && data.length > 0);
}

// --------------------------------------------------
// GET PROJECT PREVIEW IMAGE
// --------------------------------------------------

function getProjectImage(
  project: ProjectPreview,
  hasSchools: boolean | null
): string {
  const coverImage = getSocialImage(project.image_url);

  // Always prioritize the project's designated cover.
  if (coverImage !== DEFAULT_IMAGE) {
    return coverImage;
  }

  // Parent projects use their own designated cover.
  // Do not mix individual school documentation into
  // the parent project's social sharing preview.
  if (hasSchools !== false) {
    return DEFAULT_IMAGE;
  }

  // Ordinary projects may use their own gallery images.
  const galleryImages = Array.isArray(project.gallery_urls)
    ? project.gallery_urls
    : [];

  for (const galleryImage of galleryImages) {
    const image = getSocialImage(galleryImage);

    if (image !== DEFAULT_IMAGE) {
      return image;
    }
  }

  return DEFAULT_IMAGE;
}

// --------------------------------------------------
// DYNAMIC SEO AND SOCIAL SHARING METADATA
// --------------------------------------------------

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params;

  const project = await getProject(slug);

  if (!project) {
    return {
      title: 'Project Not Found',

      description:
        'This project archive is currently unavailable.',

      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const hasSchools = await getHasSchools(project.id);

  const title = project.title;

  const fallbackDescription =
    `Explore ${project.title} by ELI7 Foundation. Discover our humanitarian work, community outreach and inclusive development initiatives across Nigeria.`;

  const description =
    (project.description || fallbackDescription)
      .replace(/<[^>]*>/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 200) || fallbackDescription;

  const url = `${BASE_URL}/projects/${encodeURIComponent(
    project.slug
  )}`;

  const image = getProjectImage(project, hasSchools);

  const imageAlt =
    image === DEFAULT_IMAGE
      ? 'ELI7 Foundation Logo'
      : project.title;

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
      type: 'article',
      locale: 'en_NG',
      title,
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
// PROJECT DETAIL PAGE
// --------------------------------------------------

export default function ProjectDetailPage() {
  return <ProjectDetailClient />;
}