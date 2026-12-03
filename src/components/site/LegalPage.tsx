import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import SiteNav from '@/components/site/SiteNav';
import LegalLinks from '@/components/site/LegalLinks';
import { SALON } from '@/config/salon';
import { safeHref, toBlocks, type Inline } from '@/domain/legal-text';
import { legalValues, operatorFacts, type LegalKey } from '@/lib/legal';

type Section = { h: string; p: string[]; facts?: 'operator' | 'hosts' };

function Inlines({ parts }: { parts: Inline[] }) {
  return (
    <>
      {parts.map((x, i) => {
        if (x.kind === 'bold') return <strong key={i} className="font-semibold text-white">{x.text}</strong>;
        if (x.kind === 'text') return <span key={i}>{x.text}</span>;
        const href = safeHref(x.href);
        if (!href) return <span key={i}>{x.text}</span>;
        const cls = 'text-graffiti underline underline-offset-2 hover:text-white';
        return href.startsWith('/')
          ? <Link key={i} href={href} className={cls}>{x.text}</Link>
          : <a key={i} href={href} className={cls} {...(href.startsWith('https:') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{x.text}</a>;
      })}
    </>
  );
}

/** One legal document (spec 015): text from messages/legal/*.json, values from the salon config. */
export default async function LegalPage({ locale, doc }: { locale: string; doc: LegalKey }) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'Legal' });
  const values = legalValues(locale);
  const sections = t.raw(`docs.${doc}.sections`) as Section[];
  const prevails = t('frPrevails');

  return (
    <main className="min-h-screen bg-ink">
      <SiteNav solid />
      <article className="mx-auto max-w-3xl px-5 pt-28 pb-16 text-[15px] leading-relaxed text-neutral-300">
        <h1 className="mb-3 font-[family-name:var(--font-display)] text-4xl uppercase leading-tight text-white md:text-5xl">{t(`docs.${doc}.title`)}</h1>
        <p className="mb-1 text-xs uppercase tracking-[0.25em] text-neutral-500">{t('updated', { updated: values.updated ?? '' })}</p>
        {prevails && <p className="mb-6 text-xs text-neutral-500">{prevails}</p>}
        <div className="mt-8 space-y-10">
          {sections.map((s) => (
            <section key={s.h}>
              <h2 className="mb-3 text-lg font-bold uppercase tracking-wider text-graffiti">{s.h}</h2>
              {s.facts === 'operator' && (
                <dl className="mb-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 border border-white/10 bg-white/5 p-4">
                  {operatorFacts().map((f) => (
                    <div key={f.field} className="contents">
                      <dt className="text-neutral-500">{t(`fields.${f.field}`)}</dt>
                      <dd className="text-white">{f.href ? <a href={f.href} className="hover:text-graffiti">{f.value}</a> : f.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {s.facts === 'hosts' && (
                <ul className="mb-4 space-y-3">
                  {SALON.legal.hosts.map((h) => (
                    <li key={h.name} className="border border-white/10 bg-white/5 p-4">
                      <p className="font-semibold text-white">{h.name} — {t(`hostRoles.${h.role}`)}</p>
                      <p>{h.detail}</p>
                      <p className="text-neutral-400">{t('hostRoles.region')} : {h.region}</p>
                    </li>
                  ))}
                </ul>
              )}
              <div className="space-y-3">
                {toBlocks(s.p, values).map((b, i) =>
                  b.kind === 'p'
                    ? <p key={i}><Inlines parts={b.inline} /></p>
                    : <ul key={i} className="list-disc space-y-2 pl-5 marker:text-graffiti">{b.items.map((it, j) => <li key={j}><Inlines parts={it} /></li>)}</ul>,
                )}
              </div>
            </section>
          ))}
        </div>
        <div className="mt-14 flex flex-col items-center gap-4 border-t border-white/10 pt-8">
          <Link href="/" className="text-xs font-bold uppercase tracking-[0.3em] text-white hover:text-graffiti">← {t('nav.back')}</Link>
          <LegalLinks />
        </div>
      </article>
    </main>
  );
}
