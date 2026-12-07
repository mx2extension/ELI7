import type { Metadata } from 'next';
import MakeLoveContagiousClient from './MakeLoveContagiousClient';

const BASE_URL = 'https://eli7foundation.org';

const title = 'Make Love Contagious';

const description =
  'Everyone has something to give. Join Make Love Contagious, an open global humanitarian movement by ELI7 Foundation. Create your personalized message of love, download your artwork for free and make your willingness to give visible.';

export const metadata: Metadata = {
  title,
  description,

  alternates: {
    canonical: `${BASE_URL}/make-love-contagious`,
  },

  openGraph: {
    title: `${title} | ELI7 Foundation`,
    description,
    url: `${BASE_URL}/make-love-contagious`,
    siteName: 'ELI7 Foundation',
    type: 'website',
    locale: 'en_NG',
    images: [
      {
        url: `${BASE_URL}/logo.png`,
        alt: 'Make Love Contagious by ELI7 Foundation',
      },
    ],
  },

  twitter: {
    card: 'summary_large_image',
    title: `${title} | ELI7 Foundation`,
    description,
    images: [`${BASE_URL}/logo.png`],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function MakeLoveContagiousPage() {
  return <MakeLoveContagiousClient />;
}