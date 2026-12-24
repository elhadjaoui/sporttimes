import type { Metadata } from 'next';
import LineupBuilder, { type BuilderStart } from '@/components/builder/LineupBuilder';
import Footer from '@/components/sections/Footer';
import { blogHome } from '@/lib/blog';
import { getDictionary, HOME_PATH, languageAlternates, type Locale } from '@/lib/i18n';
import { decodeLineup, encodeLineup } from '@/lib/lineupCodec';
import { pageMetadata } from '@/lib/metadata';
import { BUILDER_PATH } from '@/lib/site';

// What the builder's route files call (app/(en)/lineup-builder,
// app/fr/createur-de-compo, app/ar/lineup-builder), so every language
// builds the same page.

// ?l= is the lineup (lib/lineupCodec.ts). ?e= marks the visitor's own
// lineup, which the builder writes into the address as it changes so a
// reload keeps it: e=1 reopens it to check and share, e=pitch on the
// pitch. A link without e= is one someone sent: it opens read-only. So
// does an e= the browser tab didn't write (copied from someone's address
// bar): the server can't tell, so the builder switches to the shared view
// once it loads (components/builder/builderHistory.ts).
export type BuilderSearchParams = { l?: string | string[]; e?: string | string[] };

const sharedLineup = (searchParams: BuilderSearchParams) =>
  decodeLineup(typeof searchParams.l === 'string' ? searchParams.l : undefined);

function builderStart(searchParams: BuilderSearchParams): BuilderStart {
  const lineup = sharedLineup(searchParams);
  const e = searchParams.e;
  return { lineup, mode: e === 'pitch' ? 'pitch' : e === '1' ? 'check' : 'shared' };
}

// A shared lineup (and the visitor's own, in the address while they work
// on it) previews as itself and stays out of search results: it is
// someone's match, not a page. The plain builder is indexed and shares
// the homepage's image in its language.
export function builderMetadata(
  locale: Locale,
  searchParams: BuilderSearchParams
): Metadata {
  const t = getDictionary(locale).builder;
  const shared = sharedLineup(searchParams);
  const metadata = pageMetadata({
    path: BUILDER_PATH[locale],
    title: `${t.title} — SPORTTIMES`,
    description: t.description,
    image: shared
      ? `/lineup-image?l=${encodeLineup(shared)}&hl=${locale}`
      : locale === 'en'
        ? undefined
        : `/${locale}/opengraph-image`,
    languages: languageAlternates(BUILDER_PATH),
  });
  if (!shared) return metadata;
  // The canonical stays the plain builder; the lineup's own address is what
  // Facebook and Messenger read the preview image from.
  return {
    ...metadata,
    openGraph: {
      ...metadata.openGraph,
      url: `${BUILDER_PATH[locale]}?l=${encodeLineup(shared)}`,
    },
    robots: { index: false, follow: true },
    // Links clicked on a shared page must not send its ?l= as the referrer.
    referrer: 'strict-origin',
  };
}

export function BuilderRoute({
  locale,
  searchParams,
}: {
  locale: Locale;
  searchParams: BuilderSearchParams;
}) {
  const dict = getDictionary(locale);
  return (
    <>
      <LineupBuilder
        locale={locale}
        t={dict.builder}
        cta={dict.cta}
        start={builderStart(searchParams)}
      />
      <Footer
        t={dict.footer}
        homePath={HOME_PATH[locale]}
        blogPath={blogHome(locale)}
        builderPath={BUILDER_PATH[locale]}
      />
    </>
  );
}
