import { describe, expect, it } from 'vitest';
import { consentCookieString, parseConsent, readConsentCookie, serializeConsent } from '@/domain/consent';
import { fill, parseInline, safeHref, toBlocks } from '@/domain/legal-text';

describe('cookie consent', () => {
  it('round-trips a choice and rejects anything else', () => {
    expect(parseConsent(serializeConsent('all'))).toBe('all');
    expect(parseConsent(serializeConsent('necessary'))).toBe('necessary');
    for (const bad of [null, '', 'all', 'v0.all', 'v1.maybe', 'v1']) expect(parseConsent(bad)).toBeNull();
  });
  it('reads the choice among other cookies', () => {
    expect(readConsentCookie('NEXT_LOCALE=fr; hi_consent=v1.necessary; x=1')).toBe('necessary');
    expect(readConsentCookie('NEXT_LOCALE=fr')).toBeNull();
  });
  it('writes a 6-month first-party cookie', () => {
    const c = consentCookieString('all', true);
    expect(c).toContain('hi_consent=v1.all');
    expect(c).toContain(`Max-Age=${182 * 86400}`);
    expect(c).toContain('SameSite=Lax; Secure');
    expect(consentCookieString('all', false)).not.toContain('Secure');
  });
});

describe('legal text', () => {
  const v = { operator: 'ROBUST CODE SARL', email: 'privacy@robust-code.com', rccm: null };
  it('fills placeholders and drops a paragraph whose value is unknown', () => {
    expect(fill('{operator} — {email}', v)).toBe('ROBUST CODE SARL — privacy@robust-code.com');
    expect(fill('RCCM : {rccm}', v)).toBeNull();
    expect(fill('Pas de valeur', v)).toBe('Pas de valeur');
  });
  it('parses links and bold', () => {
    expect(parseInline('Voir **ici** et [la politique](/confidentialite).')).toEqual([
      { kind: 'text', text: 'Voir ' }, { kind: 'bold', text: 'ici' }, { kind: 'text', text: ' et ' },
      { kind: 'link', text: 'la politique', href: '/confidentialite' }, { kind: 'text', text: '.' },
    ]);
  });
  it('groups list items and skips missing paragraphs', () => {
    const b = toBlocks(['Intro', '- un', '- deux', 'RCCM {rccm}', 'Fin'], v);
    expect(b.map((x) => x.kind)).toEqual(['p', 'ul', 'p']);
    expect(b[1].kind === 'ul' && b[1].items.length).toBe(2);
  });
  it('only renders safe link targets', () => {
    expect(safeHref('/cookies')).toBe('/cookies');
    expect(safeHref('mailto:a@b.c')).toBe('mailto:a@b.c');
    expect(safeHref('https://vercel.com')).toBe('https://vercel.com');
    for (const bad of ['javascript:alert(1)', '//evil.com', 'http://x.com']) expect(safeHref(bad)).toBeNull();
  });
});
