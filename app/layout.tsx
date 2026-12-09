import type { Metadata } from 'next';
import Script from 'next/script';
import { Space_Grotesk, Bricolage_Grotesque } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import MovingGlobeBg from '@/components/ui/MovingGlobeBg';
import EngagementReminder from '@/components/ui/EngagementReminder';

// Load the original ELI7 fonts
const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

const bricolageGrotesque = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-bricolage-grotesque',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://eli7foundation.org'),

  title: {
    default: 'ELI7 Foundation | Extending Love, Empowering Communities',
    template: '%s | ELI7 Foundation',
  },

  description:
    'Extend Love Initiative Foundation (ELI7 Foundation) is a women-led Nigerian nonprofit advancing poverty reduction, education, healthcare, women and girls empowerment, and inclusion for persons with disabilities and underserved communities.',

  keywords: [
    // Brand & Domain
    'ELI7',
    'ELI7 Foundation',
    'ELI7 NGO',
    'Extend Love Initiative',
    'Extend Love Initiative Humanitarian Foundation',

    // Hyper-Local & Regional Geography
    'NGO in Gwalameji Yelwa',
    'NGO in Bauchi State',
    'Nonprofit organization in Bauchi',
    'Charity organization in Northern Nigeria',
    'Community development Bauchi',

    // Core Programs & Beneficiaries
    'Women-led NGO in Nigeria',
    'Women empowerment Nigeria',
    'Girl child education Northern Nigeria',
    'Menstrual hygiene campaign Nigeria',
    'Menstrual health education Bauchi',
    'Sanitary kit distribution Nigeria',
    'Disability rights advocacy Nigeria',
    'Persons with disabilities inclusion Nigeria',

    // Donor, Partner & Volunteer Intent
    'Donate to NGO in Bauchi State',
    'Support NGO in Northern Nigeria',
    'Donate to NGO in Nigeria',
    'Donate to NGO in Africa',
    'CSR partnership NGO Nigeria',
    'Volunteer opportunities Bauchi State',

    // ADDED: Global Communities & Campaigns
    'ELI7 Global Communities',
    'ELI7 Communities',
    'Start an ELI7 Community',
    'Find an ELI7 Community',
    'Global humanitarian communities',
    'Community-led humanitarian initiatives',
    'Grassroots community development',
    'Make Love Contagious',
    'Make Love Contagious Campaign',
    'Global movement of kindness',
    'Inclusive community development',
    'Community-led social impact',
  ],

  authors: [{ name: 'ELI7 Foundation' }],
  creator: 'ELI7 Foundation',
  publisher: 'ELI7 Foundation',

  // ADDED: Website identity
  applicationName: 'ELI7 Foundation',
  category: 'Nonprofit Organization',

  formatDetection: {
    email: true,
    address: true,
    telephone: true,
  },

  openGraph: {
    type: 'website',
    locale: 'en_NG',
    url: 'https://eli7foundation.org',
    title: 'ELI7 Foundation | Extending Love, Empowering Communities',
    description:
      'Extend Love Initiative Foundation - Women-led foundation advancing poverty reduction, education, healthcare, women and girls empowerment, and inclusion for persons with disabilities and underserved communities across Nigeria.',
    siteName: 'ELI7 Foundation',

    // Default homepage sharing image.
    // Individual pages override this with their own images.
    images: [
      {
        url: '/logo.png',
        width: 800,
        height: 800,
        alt: 'ELI7 Foundation Logo',
      },
    ],
  },

  twitter: {
    card: 'summary_large_image',
    title: 'ELI7 Foundation | Extending Love, Empowering Communities',
    description:
      'Extend Love Initiative Foundation - Women-led foundation advancing poverty reduction, education, healthcare, women and girls empowerment, and inclusion for persons with disabilities and underserved communities across Nigeria.',
    images: ['/logo.png'],
  },

  // Favicon and device icons
  icons: {
    icon: [
      {
        url: '/favicon.ico',
      },
      {
        url: '/favicon-16x16.png',
        type: 'image/png',
        sizes: '16x16',
      },
      {
        url: '/favicon-32x32.png',
        type: 'image/png',
        sizes: '32x32',
      },
      {
        url: '/favicon-48x48.png',
        type: 'image/png',
        sizes: '48x48',
      },
    ],
    shortcut: '/favicon.ico',
    apple: [
      {
        url: '/apple-touch-icon.png',
        type: 'image/png',
        sizes: '180x180',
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NGO',
    name: 'Extend Love Initiative Humanitarian Foundation (ELI7 Foundation)',
    url: 'https://eli7foundation.org',
    logo: 'https://eli7foundation.org/logo.png',
    email: 'eli7foundation@gmail.com',
    telephone: '+2349017380098',
    address: {
      '@type': 'PostalAddress',
      addressRegion: 'Bauchi State',
      addressCountry: 'NG',
    },

    sameAs: [
      'https://eli7foundation.org',

      // ADDED: Official social profiles
      'https://instagram.com/eli7foundation',
      'https://youtube.com/@eli7foundation',
    ],

    // ADDED: Extended organization identity
    '@id': 'https://eli7foundation.org/#organization',

    alternateName: [
      'ELI7 Foundation',
      'ELI7',
      'Extend Love Initiative Foundation',
    ],

    description:
      'Extend Love Initiative Foundation (ELI7 Foundation) is a women-led Nigerian nonprofit advancing poverty reduction, education, healthcare, women and girls empowerment, and inclusion for persons with disabilities and underserved communities.',

    slogan: 'Extending Love, Empowering Communities',

    knowsAbout: [
      'Poverty reduction',
      'Education',
      'Healthcare',
      'Women and girls empowerment',
      'Menstrual health education',
      'Disability inclusion',
      'Digital literacy',
      'Community development',
      'Humanitarian assistance',
      'Global community engagement',
      'Community-led social impact',
      'Make Love Contagious',
    ],

    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': 'https://eli7foundation.org',
    },
  };

  // ADDED: Website structured data
  const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': 'https://eli7foundation.org/#website',
    url: 'https://eli7foundation.org',
    name: 'ELI7 Foundation',
    alternateName: [
      'ELI7',
      'Extend Love Initiative Foundation',
    ],
    inLanguage: 'en',
    publisher: {
      '@id': 'https://eli7foundation.org/#organization',
    },
  };

  const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

  const showMovingMap =
    process.env.NEXT_PUBLIC_ENABLE_MOVING_MAP !== 'false';

  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd),
          }}
        />

        {/* ADDED: Website identity structured data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteJsonLd),
          }}
        />

        {GA_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
              strategy="afterInteractive"
            />

            <Script
              id="google-analytics"
              strategy="afterInteractive"
            >
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){window.dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${GA_ID}');
              `}
            </Script>
          </>
        )}
      </head>

      <body
        className={`
          ${spaceGrotesk.variable}
          ${bricolageGrotesque.variable}
          bg-[#F4F1EA]
          text-[#0A0A0A]
          antialiased
          relative
          overflow-x-hidden
        `}
      >
        {showMovingMap && <MovingGlobeBg />}

        <div className="relative z-10 flex flex-col min-h-screen">
          <Navbar />

          <main className="flex-grow">
            {children}
          </main>

          <Footer />

          {/* Global engagement reminders */}
          <EngagementReminder />
        </div>
      </body>
    </html>
  );
}