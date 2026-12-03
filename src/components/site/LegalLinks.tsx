'use client';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { OPEN_COOKIE_SETTINGS } from './CookieConsent';

const PAGES = [
  ['mentions', '/mentions-legales'],
  ['privacy', '/confidentialite'],
  ['cookies', '/cookies'],
  ['terms', '/conditions'],
] as const;

/** Footer links to the legal pages + "Manage cookies" (spec 015). */
export default function LegalLinks({ className = '' }: { className?: string }) {
  const t = useTranslations('Legal.nav');
  return (
    <nav aria-label={t('mentions')} className={`flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-neutral-500 ${className}`}>
      {PAGES.map(([k, href]) => (
        <Link key={k} href={href} className="hover:text-white">{t(k)}</Link>
      ))}
      <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS))} className="hover:text-white">
        {t('manageCookies')}
      </button>
    </nav>
  );
}
