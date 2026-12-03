import { SALON, SITE_URL } from '@/config/salon';

export const LEGAL_PAGES = [
  { key: 'mentions', path: '/mentions-legales' },
  { key: 'privacy', path: '/confidentialite' },
  { key: 'cookies', path: '/cookies' },
  { key: 'terms', path: '/conditions' },
] as const;
export type LegalKey = (typeof LEGAL_PAGES)[number]['key'];

/** Values for {placeholders} in messages/legal/*.json. null = unknown → paragraph hidden. */
export function legalValues(locale: string): Record<string, string | null> {
  const op = SALON.legal.operator;
  return {
    operator: op.name,
    email: op.email,
    website: op.website,
    siteUrl: SITE_URL.replace(/^https?:\/\//, ''),
    salon: SALON.name,
    salonAddress: [SALON.address.street, SALON.address.city, SALON.address.landmark].filter(Boolean).join(', '),
    salonPhone: SALON.phone,
    currency: SALON.currency,
    cancelHours: String(SALON.booking.cancelUntilMin / 60),
    updated: new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${SALON.legal.updatedAt}T00:00:00Z`)),
  };
}

/** Operator identity rows: only the fields we actually have. */
export function operatorFacts(): { field: string; value: string; href?: string }[] {
  const op = SALON.legal.operator;
  const rows: { field: string; value: string | null; href?: string }[] = [
    { field: 'name', value: op.name },
    { field: 'form', value: op.form },
    { field: 'rccm', value: op.rccm },
    { field: 'idNat', value: op.idNat },
    { field: 'taxId', value: op.taxId },
    { field: 'address', value: op.address },
    { field: 'director', value: op.director },
    { field: 'email', value: op.email, href: `mailto:${op.email}` },
    { field: 'website', value: op.website.replace(/^https:\/\//, ''), href: op.website },
  ];
  return rows.filter((r): r is { field: string; value: string; href?: string } => !!r.value);
}
