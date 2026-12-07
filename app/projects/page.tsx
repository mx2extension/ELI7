import type { Metadata } from 'next';
import { createClient } from '@supabase/supabase-js';
import ProjectsPageClient from './ProjectsPageClient';

export const dynamic = 'force-dynamic';

const BASE_URL = 'https://eli7foundation.org';
const DEFAULT_IMAGE = `${BASE_URL}/logo.png`;

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface ProjectPreview {
  id: string;
  title: string;
  slug: string;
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
// GET PROJECT COVER IMAGE
// --------------------------------------------------

function getProjectImage(project: ProjectPreview): string {
  const candidates = [
    project.image_url,
    ...(Array.isArray(project.gallery_urls)
      ? project.gallery_urls
      : []),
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
// FETCH PROJECTS
// --------------------------------------------------

async function getProjects(): Promise<ProjectPreview[]> {
  const { data, error } = await supabase
    .from('projects')
    .select('id, title, slug, image_url, gallery_urls')
    .order('event_date', {
      ascending: false,
      nullsFirst: false,
    })
    .order('created_at', {
      ascending: false,
    });

  if (error) {
    console.error('Projects metadata fetch error:', error);
    return [];
  }

  return (data || []) as ProjectPreview[];
}

// --------------------------------------------------
// DYNAMIC SEO AND SOCIAL SHARING METADATA
// --------------------------------------------------

export async function generateMetadata(): Promise<Metadata> {
  const projects = await getProjects();

  const coverProject = projects.find(
    (project) => getProjectImage(project) !== DEFAULT_IMAGE
  );

  const image = coverProject
    ? getProjectImage(coverProject)
    : DEFAULT_IMAGE;

  const title = 'Our Projects & Programs';

  const description =
    'Explore ELI7 Foundation’s humanitarian projects, community outreaches, menstrual health education, disability inclusion initiatives, women and girls empowerment, healthcare and sustainable community development across Bauchi State and Nigeria.';

  const url = `${BASE_URL}/projects`;

  const imageAlt =
    coverProject?.title || 'ELI7 Foundation Projects';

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
// PROJECTS PAGE
// --------------------------------------------------

export default function ProjectsPage() {
  return <ProjectsPageClient />;
}