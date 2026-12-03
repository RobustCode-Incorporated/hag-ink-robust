import { hasLocale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import LegalPage from '@/components/site/LegalPage';
import { routing } from '@/i18n/routing';
import { legalValues } from '@/lib/legal';
import { localeAlternates } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Legal' });
  const v = legalValues(locale);
  return {
    title: t('docs.mentions.title'),
    description: t('docs.mentions.description', { salon: v.salon ?? '' }),
    alternates: localeAlternates(locale, '/mentions-legales'),
  };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  return <LegalPage locale={locale} doc="mentions" />;
}
