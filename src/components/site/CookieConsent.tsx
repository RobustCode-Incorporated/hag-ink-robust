'use client';
import { Analytics } from '@vercel/analytics/next';
import { useTranslations } from 'next-intl';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { Link } from '@/i18n/navigation';
import { consentCookieString, readConsentCookie, type ConsentChoice } from '@/domain/consent';

export const OPEN_COOKIE_SETTINGS = 'hi:cookie-settings';
const CONSENT_CHANGED = 'hi:consent-changed';

// The choice lives in a cookie: read it as an external store (no flash, no hydration mismatch).
const subscribe = (cb: () => void) => {
  window.addEventListener(CONSENT_CHANGED, cb);
  return () => window.removeEventListener(CONSENT_CHANGED, cb);
};
const snapshot = (): ConsentChoice | 'none' => readConsentCookie(document.cookie) ?? 'none';
const serverSnapshot = (): 'pending' => 'pending';

/**
 * Cookie banner + audience measurement gate (spec 015). Vercel Web Analytics only loads after
 * "Accept". Refuse and Accept have the same weight. "Manage cookies" (footer) reopens the banner.
 */
export default function CookieConsent() {
  const t = useTranslations('Consent');
  const choice = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  const [reopened, setReopened] = useState(false);

  useEffect(() => {
    const reopen = () => setReopened(true);
    window.addEventListener(OPEN_COOKIE_SETTINGS, reopen);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS, reopen);
  }, []);

  const decide = (c: ConsentChoice) => {
    const wasOn = choice === 'all';
    document.cookie = consentCookieString(c, location.protocol === 'https:');
    setReopened(false);
    window.dispatchEvent(new Event(CONSENT_CHANGED));
    if (wasOn && c === 'necessary') location.reload(); // unload the analytics script already running
  };

  const open = choice === 'none' || (reopened && choice !== 'pending');

  return (
    <>
      {choice === 'all' && <Analytics />}
      {open && (
        <div role="dialog" aria-live="polite" aria-labelledby="cookie-title"
          className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-xl border border-white/15 bg-black/95 p-5 text-sm text-neutral-300 shadow-2xl backdrop-blur-md sm:inset-x-auto sm:right-4 sm:bottom-4">
          <p id="cookie-title" className="mb-2 text-xs font-bold uppercase tracking-[0.3em] text-graffiti">{t('title')}</p>
          <p className="mb-4 leading-relaxed">
            {t('body')}{' '}
            <Link href="/cookies" className="underline underline-offset-2 hover:text-white">{t('more')}</Link>
          </p>
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => decide('necessary')}
              className="border border-white/40 px-4 py-3 font-bold uppercase tracking-wider text-white hover:bg-white/10">{t('refuse')}</button>
            <button type="button" onClick={() => decide('all')}
              className="border border-graffiti bg-graffiti px-4 py-3 font-bold uppercase tracking-wider text-black hover:brightness-110">{t('accept')}</button>
          </div>
        </div>
      )}
    </>
  );
}
