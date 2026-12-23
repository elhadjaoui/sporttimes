import { body, display, mono } from '@/app/fonts';
import '@/app/globals.css';
import ConsentBanner from '@/components/ui/ConsentBanner';
import GrainOverlay from '@/components/ui/GrainOverlay';
import LenisProvider from '@/components/ui/LenisProvider';
import Nav from '@/components/ui/Nav';
import ProgressScrubber from '@/components/ui/ProgressScrubber';
import AmbientLayer from '@/components/ui/AmbientLayer';
import RevealObserver from '@/components/ui/RevealObserver';
import SiteAnalytics from '@/components/ui/SiteAnalytics';
import StyledJsxRegistry from '@/components/ui/StyledJsxRegistry';
import { blogHome } from '@/lib/blog';
import { GA_ID } from '@/lib/consent';
import { BUILDER_PATH } from '@/lib/site';
import {
  getDictionary,
  HOME_PATH,
  LANGUAGES,
  LOCALES,
  type Locale,
} from '@/lib/i18n';

// The <html> and <body> every page shares. A nested layout can't change
// <html lang>, so each layout renders this itself with its own language.
// `fonts` adds a language's own fonts (app/ar/layout.tsx): their classes,
// and the font stacks that put them after the Latin ones.
export default function RootShell({
  locale,
  fonts,
  children,
}: {
  locale: Locale;
  fonts?: { className: string; style: React.CSSProperties };
  children: React.ReactNode;
}) {
  return (
    <html
      lang={locale}
      dir={LANGUAGES[locale].dir}
      className={`${display.variable} ${body.variable} ${mono.variable}${fonts ? ` ${fonts.className}` : ''}`}
      style={fonts?.style}
    >
      <body className="bg-bg text-ink antialiased">
        <StyledJsxRegistry>
          <AmbientLayer />
          <LenisProvider>
            <Nav
              t={getDictionary(locale).chrome}
              homePath={HOME_PATH[locale]}
              builderPath={BUILDER_PATH[locale]}
              blogPath={blogHome(locale)}
              otherHomes={LOCALES.filter((other) => other !== locale).map(
                (other) => ({
                  href: HOME_PATH[other],
                  lang: other,
                  short: LANGUAGES[other].short,
                  label: LANGUAGES[other].label,
                  dir: LANGUAGES[other].dir,
                }),
              )}
            />
            <ProgressScrubber />
            {children}
          </LenisProvider>
          <GrainOverlay />
          <RevealObserver />
          <SiteAnalytics />
          {GA_ID && <ConsentBanner t={getDictionary(locale).consent} />}
        </StyledJsxRegistry>
      </body>
    </html>
  );
}
