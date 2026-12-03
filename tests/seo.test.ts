import { describe, expect, it } from 'vitest';
import { AI_CRAWLERS, businessGraph, llmsTxt, openingHoursSpec, robotsRules, type SeoSalon } from '@/domain/seo';

const salon: SeoSalon = {
  name: 'Hag & Ink', description: 'Barber and tattoo.', siteUrl: 'https://www.hag-ink.com', phone: '+243841938211',
  address: { street: '2 Avenue Colonel Lukusa', postalCode: '', city: 'Kinshasa (Gombe)', country: 'CD', countryName: 'DR Congo', landmark: 'Rond-point Forescom' },
  areaServed: 'Kinshasa', timezone: 'Africa/Kinshasa', geo: null, mapsUrl: 'https://maps.google.com/?q=x',
  sameAs: ['https://instagram.com/x', null, 'https://tiktok.com/@x'], rating: { value: 4.8, count: 4 },
  currency: 'USD', languages: ['fr', 'es', 'nl', 'en'], image: 'https://www.hag-ink.com/a.jpg', logo: 'https://www.hag-ink.com/l.png',
};
const hours = [{ opens: '13:00', closes: '19:30' }, ...Array(4).fill({ opens: '10:00', closes: '20:30' }), { opens: '10:00', closes: '21:30' }, null];
const services = [{ name: 'Adult haircut', priceCents: 2000, category: 'COUPE' }, { name: 'Locks', priceCents: 0, category: 'LOCKS' }];

describe('robots rules', () => {
  it('blocks everything while noIndex', () => {
    expect(robotsRules(true)).toEqual([{ userAgent: '*', disallow: '/' }]);
  });
  it('opens the public site to search and AI crawlers, never the private areas', () => {
    const r = robotsRules(false);
    expect(r.every((x) => x.allow === '/')).toBe(true);
    expect(r[1].userAgent).toEqual(AI_CRAWLERS);
    for (const x of r) expect(x.disallow).toEqual(expect.arrayContaining(['/gestion', '/api/', '/rdv/']));
    expect(r.some((x) => x.disallow === '/')).toBe(false);
  });
});

describe('schema.org graph', () => {
  it('groups days with the same hours and skips closed days', () => {
    const spec = openingHoursSpec(hours);
    expect(spec).toHaveLength(3);
    expect(spec[1]).toMatchObject({ dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday'], opens: '10:00', closes: '20:30' });
    expect(spec.flatMap((s) => s.dayOfWeek)).not.toContain('Saturday');
  });
  it('describes the business with prices only when known and a localised booking action', () => {
    const g = businessGraph(salon, hours, services, 'en');
    const biz = JSON.parse(JSON.stringify(g['@graph'][1]));
    expect(biz['@type']).toEqual(['BarberShop', 'TattooParlor']);
    expect(biz.telephone).toBe('+243841938211');
    expect(biz.geo).toBeUndefined(); // never invented
    expect(biz.address.postalCode).toBeUndefined();
    expect(biz.sameAs).toEqual(['https://instagram.com/x', 'https://tiktok.com/@x']);
    expect(biz.hasOfferCatalog.itemListElement[0]).toMatchObject({ price: '20.00', priceCurrency: 'USD' });
    expect(biz.hasOfferCatalog.itemListElement[1].price).toBeUndefined();
    expect(biz.potentialAction.target.urlTemplate).toBe('https://www.hag-ink.com/en/reserver');
    expect(businessGraph(salon, hours, services, 'fr')['@graph'][1]).toMatchObject({ potentialAction: { target: { urlTemplate: 'https://www.hag-ink.com/reserver' } } });
  });
});

describe('llms.txt', () => {
  it('gives an AI the facts to answer and cite', () => {
    const t = llmsTxt(salon, hours, services);
    expect(t.startsWith('# Hag & Ink\n\n> Barber and tattoo.')).toBe(true);
    expect(t).toContain('- Adult haircut: 20 USD');
    expect(t).toContain('- Locks: price on site / on quote');
    expect(t).toContain('- Saturday: closed');
    expect(t).toContain('near Rond-point Forescom, DR Congo');
    expect(t).toContain('(https://www.hag-ink.com/reserver)');
    expect(t).not.toContain('null');
  });
});
