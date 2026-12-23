import dynamic from 'next/dynamic';
import Blog from '@/components/sections/Blog';
import BuilderTeaser from '@/components/sections/BuilderTeaser';
import FAQ from '@/components/sections/FAQ';
import Hero from '@/components/sections/Hero';
import HowItWorks from '@/components/sections/HowItWorks';
import Problem from '@/components/sections/Problem';
import Story from '@/components/sections/Story';
import { HOME_PATH, type Dictionary, type Locale } from '@/lib/i18n';
import { BUILDER_PATH } from '@/lib/site';

// Below-the-fold sections that carry their own heavier code, split out so
// the first load stays lean. Each has a height-preserving fallback to
// avoid layout shift while its chunk loads on a client-side visit.
const Film = dynamic(() => import('@/components/sections/Film'), {
  loading: () => <SectionFallback minH="60vh" />,
});
const Download = dynamic(() => import('@/components/sections/Download'), {
  loading: () => <SectionFallback minH="80vh" />,
});
const Footer = dynamic(() => import('@/components/sections/Footer'), {
  loading: () => <SectionFallback minH="30vh" />,
});

function SectionFallback({ minH }: { minH: string }) {
  return <div aria-hidden style={{ minHeight: minH, width: '100%' }} />;
}

// The homepage in one language: every section gets its own part of the
// dictionary. Order follows the matchday editorial spec
// (docs/superpowers/specs/2026-12-23-matchday-editorial-design.md). Every
// section after the hero is a sheet laid over the one before it, and so is
// the footer, which follows <main> as the page's contentinfo
// (.sheets in app/globals.css).
export default function HomePage({
  locale,
  dict,
  structuredData,
  blogPath,
}: {
  locale: Locale;
  dict: Dictionary;
  structuredData?: object;
  blogPath?: string;
}) {
  const builderPath = BUILDER_PATH[locale];
  return (
    <>
    <main className="relative sheets">
      {structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      )}
      <Hero t={dict.hero} cta={dict.cta} builderPath={builderPath} />
      <Problem t={dict.problem} />
      <HowItWorks t={dict.howItWorks} />
      <BuilderTeaser
        t={dict.builderTeaser}
        builderPath={builderPath}
        locale={locale}
        dir={locale === 'ar' ? 'rtl' : 'ltr'}
      />
      <Story t={dict.story} />
      <Film t={dict.film} />
      <FAQ t={dict.faq} />
      <Blog locale={locale} />
      <Download t={dict.download} cta={dict.cta} builderPath={builderPath} />
    </main>
    <Footer
      t={dict.footer}
      homePath={HOME_PATH[locale]}
      blogPath={blogPath}
      builderPath={builderPath}
    />
    </>
  );
}
