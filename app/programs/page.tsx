import type { Metadata } from 'next';
import { cache } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase/client';
import type { ExtendedProgram } from '@/types/programs';

import {
  ArrowUpRight,
  PlayCircle,
  Globe2,
  MapPin,
  Layers,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

const BASE_URL = 'https://eli7foundation.org';
const DEFAULT_IMAGE = `${BASE_URL}/logo.png`;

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
// FETCH PUBLISHED PROGRAMS
// --------------------------------------------------

const getPrograms = cache(
  async (): Promise<ExtendedProgram[]> => {
    const { data, error } = await supabase
      .from('programs')
      .select('*')
      .eq('is_published', true)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching programs:', error);
      return [];
    }

    return (data || []) as ExtendedProgram[];
  }
);

// --------------------------------------------------
// DYNAMIC SEO AND SOCIAL SHARING METADATA
// --------------------------------------------------

export async function generateMetadata(): Promise<Metadata> {
  const programs = await getPrograms();

  // Automatically select the newest published program
  // that has a valid cover image.
  const coverProgram = programs.find(
    (program) =>
      program.hero_image &&
      getSocialImage(program.hero_image) !== DEFAULT_IMAGE
  );

  const image = getSocialImage(coverProgram?.hero_image);

  const title = 'Our Programs';

  const description =
    'Explore ELI7 Foundation’s programmes, educational experiences, community outreach, healthcare, digital inclusion, women and girls empowerment, and opportunities for persons with disabilities and underserved communities across Nigeria.';

  const url = `${BASE_URL}/programs`;

  const imageAlt =
    coverProgram?.hero_image_alt ||
    coverProgram?.title ||
    'ELI7 Foundation Programs';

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
// PROGRAMS PAGE
// --------------------------------------------------

export default async function ProgramsPage() {
  const programs = await getPrograms();

  return (
    <main className="min-h-screen bg-transparent text-[#0A0A0A]">
      <div className="max-w-7xl mx-auto px-6 py-16">

        {/* Introduction */}

        <section className="mb-12">

          <span className="text-[#C62828] font-bold text-xs tracking-widest uppercase">
            Learn. Participate. Make an Impact.
          </span>

          <h1 className="text-4xl md:text-6xl font-extrabold font-['Bricolage_Grotesque'] text-[#0A0A0A] mt-3">
            Our Programs
          </h1>

          <p className="text-base md:text-lg text-[#0A0A0A] mt-4 max-w-2xl leading-relaxed">
            Explore the conversations, learning experiences, outreach and
            initiatives through which ELI7 Foundation promotes inclusion,
            expands access to knowledge and creates opportunities for
            communities to participate in development.
          </p>

          <details className="group mt-5 max-w-3xl">

            <summary className="cursor-pointer list-none inline-flex items-center gap-2 font-bold text-[#C62828] hover:underline">
              <span className="group-open:hidden">
                See more about our work
              </span>

              <span className="hidden group-open:inline">
                See less
              </span>

              <span className="text-lg group-open:rotate-180 transition-transform">
                ↓
              </span>
            </summary>

            <div className="pt-5 space-y-4 text-[#0A0A0A] font-medium leading-relaxed">

              <p>
                At ELI7 Foundation, we believe development should include
                everyone. For too long, support for persons with disabilities
                has stopped at occasional relief funds or isolated educational
                aid, leaving too many locked out of the digital skills, digital
                awareness, and everyday learning opportunities available to the
                wider public.
              </p>

              <p>
                True inclusion means participating as equal members of
                society—not on the sidelines—and that includes the digital
                world. We advocate for persons with disabilities, particularly
                women and girls, to have full, equal opportunities to learn,
                build digital literacy, contribute ideas, and shape the
                solutions that affect their lives.
              </p>

              <p>
                Our work bridges knowledge and opportunity gaps across
                education, digital and technology inclusion, women&apos;s
                empowerment, healthcare, agriculture, entrepreneurship, skills
                development, and community outreach. We use online
                conversations, X Spaces, videos, virtual engagements, and
                physical community activities to make learning and
                participation accessible to all.
              </p>

              <p>
                Inclusion is not a separate consideration in our work—it is
                how we approach every initiative. Everyone deserves the
                opportunity to be fully included, both offline and in the
                digital world.
              </p>

            </div>
          </details>
        </section>

        {/* Programmes */}

        <section>

          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-8">

            <div>
              <span className="text-[#00897B] font-bold text-xs tracking-widest uppercase">
                Explore and Discover
              </span>

              <h2 className="text-2xl md:text-3xl font-bold font-['Bricolage_Grotesque'] text-[#0A0A0A] mt-2">
                Programs and Experiences
              </h2>
            </div>

            <p className="text-sm text-[#0A0A0A] font-medium">
              Discover our activities, conversations and initiatives.
            </p>

          </div>

          {programs.length > 0 ? (

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">

              {programs.map(program => (

                <Link
                  key={program.id}
                  href={`/programs/${program.slug}`}
                  className="group flex flex-col"
                  aria-label={`View ${program.title}`}
                >

                  <article className="flex flex-col h-full">

                    <div className="relative aspect-[16/10] overflow-hidden border-2 border-[#0A0A0A] bg-[#F4F1EA]">

                      {program.hero_image ? (
                        <img
                          src={program.hero_image}
                          alt={program.hero_image_alt || program.title}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-[#00897B]/10">
                          <PlayCircle className="w-14 h-14 text-[#00897B]" />
                        </div>
                      )}

                      <div className="absolute top-3 left-3 bg-[#C62828] text-white text-xs font-bold uppercase tracking-wide px-3 py-2 border border-[#0A0A0A]">
                        {program.category}
                      </div>

                    </div>

                    <div className="pt-5 flex flex-col flex-1">

                      <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-[#00897B] mb-3">

                        {program.delivery_mode && (
                          <span className="inline-flex items-center gap-1 capitalize">

                            {program.delivery_mode === 'online' ? (
                              <Globe2 className="w-3.5 h-3.5" />
                            ) : program.delivery_mode === 'physical' ? (
                              <MapPin className="w-3.5 h-3.5" />
                            ) : (
                              <Layers className="w-3.5 h-3.5" />
                            )}

                            {program.delivery_mode}

                          </span>
                        )}

                        <span className="capitalize">
                          {program.status}
                        </span>

                      </div>

                      <h3 className="text-xl md:text-2xl font-bold font-['Bricolage_Grotesque'] text-[#0A0A0A] leading-snug mb-3 group-hover:text-[#C62828] transition-colors">
                        {program.title}
                      </h3>

                      <p className="text-sm text-[#0A0A0A] leading-relaxed mb-5">
                        {program.short_description}
                      </p>

                      <div className="mt-auto pt-4 border-t border-[#0A0A0A]/20">

                        <span className="inline-flex items-center gap-2 text-[#C62828] font-bold text-sm group-hover:underline">
                          View Program
                          <ArrowUpRight className="w-4 h-4" />
                        </span>

                      </div>

                    </div>
                  </article>
                </Link>
              ))}
            </div>

          ) : (

            <p className="py-10 text-[#0A0A0A] font-medium">
              Our programs are being updated. Please check back soon.
            </p>

          )}
        </section>
      </div>
    </main>
  );
}