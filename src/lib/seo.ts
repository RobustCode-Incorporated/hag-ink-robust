import { SALON, SITE_URL } from '@/config/salon';
import { routing } from '@/i18n/routing';
import type { SeoSalon } from '@/domain/seo';

/** The salon config seen by the SEO/GEO builders (spec 014). */
export function seoSalon(description: string): SeoSalon {
  return {
    name: SALON.name,
    description,
    siteUrl: SITE_URL,
    phone: SALON.phone ? `+${SALON.phone.replace(/^\+/, '')}` : null,
    address: SALON.address,
    areaServed: SALON.areaServed,
    timezone: SALON.timezone,
    geo: SALON.geo,
    mapsUrl: SALON.mapsUrl,
    sameAs: [SALON.instagram, SALON.tiktok, SALON.snapchat, SALON.planityUrl],
    rating: SALON.rating,
    currency: SALON.currency,
    languages: routing.locales,
    image: `${SITE_URL}/salon/fauteuil-plafond.jpg`,
    logo: `${SITE_URL}/salon/logo.png`,
  };
}

/** Canonical + hreflang for a public path ('' = home), French unprefixed. */
export function localeAlternates(locale: string, path: string) {
  const href = (l: string) => `${l === 'fr' ? '' : `/${l}`}${path}` || '/';
  return {
    canonical: href(locale),
    languages: { ...Object.fromEntries(routing.locales.map((l) => [l, href(l)])), 'x-default': href('fr') },
  };
}
