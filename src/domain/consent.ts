// Cookie consent (spec 015): one first-party cookie keeps the visitor's choice.
// Strictly necessary cookies need no consent; audience measurement only runs after "accept".

export type ConsentChoice = 'all' | 'necessary';

export const CONSENT_COOKIE = 'hi_consent';
export const CONSENT_VERSION = 'v1'; // bump when the cookie list changes: everyone is asked again
export const CONSENT_MAX_AGE_DAYS = 182; // ~6 months, then we ask again

export function serializeConsent(choice: ConsentChoice): string {
  return `${CONSENT_VERSION}.${choice}`;
}

/** null = no valid choice yet (missing, garbled or older version) → show the banner. */
export function parseConsent(raw: string | null | undefined): ConsentChoice | null {
  if (!raw) return null;
  const [version, choice] = raw.split('.');
  if (version !== CONSENT_VERSION) return null;
  return choice === 'all' || choice === 'necessary' ? choice : null;
}

export function readConsentCookie(cookieHeader: string): ConsentChoice | null {
  const hit = cookieHeader.split(';').map((c) => c.trim()).find((c) => c.startsWith(`${CONSENT_COOKIE}=`));
  return parseConsent(hit ? decodeURIComponent(hit.slice(CONSENT_COOKIE.length + 1)) : null);
}

export function consentCookieString(choice: ConsentChoice, secure: boolean): string {
  return `${CONSENT_COOKIE}=${serializeConsent(choice)}; Max-Age=${CONSENT_MAX_AGE_DAYS * 86400}; Path=/; SameSite=Lax${secure ? '; Secure' : ''}`;
}
