import { hasLocale } from 'next-intl';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { listBookableBarbers, listServices, type Locale } from '@/lib/booking';
import { getOpeningHours } from '@/lib/hours';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { businessGraph } from '@/domain/seo';
import { seoSalon } from '@/lib/seo';
import HomeClient from './HomeClient';

export const revalidate = 300;

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const [services, barbers, hours] = await Promise.all([
    listServices(locale as Locale, { onlineOnly: true }),
    listBookableBarbers(),
    getOpeningHours(),
  ]);

  const t = await getTranslations({ locale, namespace: 'Metadata' });
  const jsonLd = businessGraph(
    seoSalon(t('description')),
    hours,
    services.map((s) => ({ name: s.name, priceCents: s.price_cents, category: s.category })),
    locale,
  );

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <HomeClient
        services={services.map((s) => ({ id: s.id, name: s.name, category: s.category, durationMin: s.duration_min, priceCents: s.price_cents, allowedDays: s.allowed_days }))}
        barbers={barbers.map((b) => ({ id: b.id, name: b.display_name, instagram: b.instagram }))}
        hours={hours}
      />
    </>
  );
}
