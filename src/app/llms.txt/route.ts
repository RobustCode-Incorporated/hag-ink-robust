import { getTranslations } from 'next-intl/server';
import { SALON } from '@/config/salon';
import { llmsTxt } from '@/domain/seo';
import { listServices } from '@/lib/booking';
import { getOpeningHours } from '@/lib/hours';
import { seoSalon } from '@/lib/seo';

// /llms.txt (llmstxt.org) for AI answer engines (spec 014). English = the language they read best.
export const dynamic = 'force-dynamic'; // reads the DB at request time, cached 1 h at the edge

export async function GET() {
  if (SALON.noIndex) return new Response('Not found', { status: 404 });
  const t = await getTranslations({ locale: 'en', namespace: 'Metadata' });
  const [services, hours] = await Promise.all([listServices('en', { onlineOnly: true }), getOpeningHours()]);
  const body = llmsTxt(
    seoSalon(t('description')),
    hours,
    services.map((s) => ({ name: s.name, priceCents: s.price_cents, category: s.category })),
  );
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400' } });
}
