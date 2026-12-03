import type { Metadata, Viewport } from 'next';
import { Anton, Archivo } from 'next/font/google';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { SALON, SITE_URL } from '@/config/salon';
import { localeAlternates } from '@/lib/seo';
import CookieConsent from '@/components/site/CookieConsent';
import '../globals.css';

const anton = Anton({ weight: '400', subsets: ['latin'], variable: '--font-anton' });
const archivo = Archivo({ subsets: ['latin'], variable: '--font-archivo' });

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = { themeColor: '#050505' };

const OG_LOCALE: Record<string, string> = { fr: 'fr_FR', en: 'en_US', es: 'es_ES', nl: 'nl_BE' };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata' });
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t('title'), template: `%s — ${t('title')}` },
    description: t('description'),
    alternates: localeAlternates(locale, ''),
    applicationName: SALON.name,
    category: 'Barber shop & tattoo studio',
    formatDetection: { telephone: true, address: true },
    robots: SALON.noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
    openGraph: {
      siteName: SALON.name,
      locale: OG_LOCALE[locale] ?? 'fr_FR',
      alternateLocale: routing.locales.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
      type: 'website',
      url: locale === 'fr' ? '/' : `/${locale}`,
      images: [{ url: '/salon/fauteuil-plafond.jpg', alt: t('title') }],
    },
  };
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return (
    <html lang={locale} className={`${anton.variable} ${archivo.variable}`}>
      <body className="min-h-screen bg-ink font-[family-name:var(--font-body)] text-neutral-200">
        <NextIntlClientProvider>
          {children}
          <CookieConsent />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
