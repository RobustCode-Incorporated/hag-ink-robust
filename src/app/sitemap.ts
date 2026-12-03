import type { MetadataRoute } from 'next';
import { SALON, SITE_URL } from '@/config/salon';
import { routing } from '@/i18n/routing';

const PAGES = [
  { path: '', priority: 1 },
  { path: '/reserver', priority: 0.8 },
  { path: '/ambassadeurs', priority: 0.4 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  if (SALON.noIndex) return [];
  const url = (l: string, path: string) => `${SITE_URL}${l === 'fr' ? '' : `/${l}`}${path}`;
  return PAGES.flatMap(({ path, priority }) =>
    routing.locales.map((l) => ({
      url: url(l, path),
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority,
      alternates: { languages: Object.fromEntries(routing.locales.map((x) => [x, url(x, path)])) },
    })),
  );
}
