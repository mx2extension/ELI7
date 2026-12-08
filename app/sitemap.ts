import { MetadataRoute } from 'next';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://eli7foundation.org';

  // Static routes
  const routes = [
    '',
    '/about',
    '/our-work',
    '/programs',
    '/projects',
    '/impact',
    '/stories',
    '/news',
    '/gallery',
    '/get-involved',
    '/volunteer',
    '/partner',
    '/donate',
    '/store',
    '/contact',
    '/make-love-contagious',
    '/faq',
    '/careers',
    '/team',

    // Story submission
    '/stories/submit',

    // ELI7 Global Communities
    '/communities',
    '/communities/explore',
    '/communities/update',

  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1.0 : 0.8,
  }));

  return [...routes];
}