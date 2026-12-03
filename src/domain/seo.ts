// Search engines (SEO) and AI answer engines (GEO): pure builders for robots rules,
// the schema.org graph and /llms.txt (spec 014). No I/O here: pages pass the data in.

export type SeoHours = ({ opens: string; closes: string } | null)[]; // index 0 = Sunday
export type SeoService = { name: string; priceCents: number; category: string };

export type SeoSalon = {
  name: string;
  description: string;
  siteUrl: string;
  phone: string | null;
  address: { street: string; postalCode: string; city: string; country: string; countryName: string; landmark?: string };
  areaServed: string;
  timezone: string;
  geo: { lat: number; lng: number } | null;
  mapsUrl: string;
  sameAs: (string | null | undefined)[];
  rating: { value: number; count: number } | null;
  currency: string;
  languages: readonly string[];
  image: string;
  logo: string;
};

/** Private areas never crawled, whatever the bot. */
export const PRIVATE_PATHS = ['/api/', '/gestion', '/rdv/', '/*/rdv/', '/experience/', '/*/experience/', '/ambassadeurs/portail', '/*/ambassadeurs/portail'];

/**
 * AI crawlers named on purpose: some sites block them by default, and an explicit allow
 * tells the answer engines (ChatGPT, Claude, Perplexity, Gemini, Copilot, Apple) they may
 * read and cite the public pages.
 */
export const AI_CRAWLERS = [
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User',
  'ClaudeBot', 'Claude-SearchBot', 'Claude-User',
  'PerplexityBot', 'Perplexity-User',
  'Google-Extended', 'Applebot-Extended', 'Bingbot', 'CCBot',
];

export type RobotsRule = { userAgent: string | string[]; allow?: string | string[]; disallow?: string | string[] };

export function robotsRules(noIndex: boolean): RobotsRule[] {
  if (noIndex) return [{ userAgent: '*', disallow: '/' }];
  return [
    { userAgent: '*', allow: '/', disallow: PRIVATE_PATHS },
    { userAgent: AI_CRAWLERS, allow: '/', disallow: PRIVATE_PATHS },
  ];
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** Days with the same hours grouped in one spec, as Google prefers. */
export function openingHoursSpec(hours: SeoHours) {
  const groups = new Map<string, string[]>();
  hours.forEach((h, i) => {
    if (!h) return;
    const k = `${h.opens}-${h.closes}`;
    groups.set(k, [...(groups.get(k) ?? []), DAYS[i]]);
  });
  return [...groups].map(([k, days]) => {
    const [opens, closes] = k.split('-');
    return { '@type': 'OpeningHoursSpecification', dayOfWeek: days, opens, closes };
  });
}

/** One linked graph: WebSite + the business (barber shop and tattoo parlour). */
export function businessGraph(s: SeoSalon, hours: SeoHours, services: SeoService[], locale: string) {
  const id = `${s.siteUrl}/#business`;
  const bookUrl = `${s.siteUrl}${locale === 'fr' ? '' : `/${locale}`}/reserver`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${s.siteUrl}/#website`,
        url: s.siteUrl,
        name: s.name,
        inLanguage: s.languages,
        publisher: { '@id': id },
      },
      {
        '@type': ['BarberShop', 'TattooParlor'],
        '@id': id,
        name: s.name,
        description: s.description,
        url: s.siteUrl,
        image: s.image,
        logo: s.logo,
        ...(s.phone ? { telephone: s.phone } : {}),
        priceRange: '$',
        currenciesAccepted: s.currency,
        paymentAccepted: 'Cash',
        address: {
          '@type': 'PostalAddress',
          streetAddress: s.address.street,
          ...(s.address.postalCode ? { postalCode: s.address.postalCode } : {}),
          addressLocality: s.address.city,
          addressCountry: s.address.country,
        },
        ...(s.geo ? { geo: { '@type': 'GeoCoordinates', latitude: s.geo.lat, longitude: s.geo.lng } } : {}),
        hasMap: s.mapsUrl,
        areaServed: { '@type': 'City', name: s.areaServed },
        sameAs: s.sameAs.filter(Boolean),
        knowsLanguage: s.languages,
        ...(s.rating ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: s.rating.value, reviewCount: s.rating.count, bestRating: 5 } } : {}),
        openingHoursSpecification: openingHoursSpec(hours),
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: s.name,
          itemListElement: services.map((v) => ({
            '@type': 'Offer',
            itemOffered: { '@type': 'Service', name: v.name, category: v.category },
            ...(v.priceCents > 0 ? { price: (v.priceCents / 100).toFixed(2), priceCurrency: s.currency } : {}),
          })),
        },
        potentialAction: {
          '@type': 'ReserveAction',
          target: { '@type': 'EntryPoint', urlTemplate: bookUrl, actionPlatform: ['http://schema.org/DesktopWebPlatform', 'http://schema.org/MobileWebPlatform'] },
        },
      },
    ],
  };
}

function money(cents: number, currency: string) {
  return cents > 0 ? `${(cents / 100).toFixed(cents % 100 ? 2 : 0)} ${currency}` : 'price on site / on quote';
}

/** /llms.txt (llmstxt.org): the facts an AI assistant needs to answer about the salon and cite it. */
export function llmsTxt(s: SeoSalon, hours: SeoHours, services: SeoService[]): string {
  const hourLines = hours.map((h, i) => `- ${DAYS[i]}: ${h ? `${h.opens}–${h.closes}` : 'closed'}`);
  const serviceLines = services.map((v) => `- ${v.name}: ${money(v.priceCents, s.currency)}`);
  const addr = [s.address.street, s.address.city, s.address.landmark ? `near ${s.address.landmark}` : '', s.address.countryName].filter(Boolean).join(', ');
  return [
    `# ${s.name}`,
    '',
    `> ${s.description}`,
    '',
    '## Key facts',
    `- Business: barber shop and tattoo studio`,
    `- Address: ${addr}`,
    ...(s.phone ? [`- Phone / WhatsApp: ${s.phone}`] : []),
    `- Map: ${s.mapsUrl}`,
    ...(s.rating ? [`- Google rating: ${s.rating.value}/5 (${s.rating.count} reviews)`] : []),
    `- Payment: on site, ${s.currency}`,
    `- Website languages: ${s.languages.join(', ')}`,
    '',
    `## Opening hours (${s.timezone})`,
    ...hourLines,
    '',
    '## Services and prices',
    ...serviceLines,
    '- Tattoo: on quote, at the studio',
    '',
    '## Pages',
    `- [Home](${s.siteUrl}/): salon, team, services, hours, location`,
    `- [Book online](${s.siteUrl}/reserver): choose service, barber and time; pay on site`,
    `- [Ambassador programme](${s.siteUrl}/ambassadeurs): creators and regular clients`,
    `- English: ${s.siteUrl}/en · Español: ${s.siteUrl}/es · Nederlands: ${s.siteUrl}/nl`,
    '',
    '## Social',
    ...s.sameAs.filter(Boolean).map((u) => `- ${u}`),
    '',
  ].join('\n');
}
