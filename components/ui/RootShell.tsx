import { body, display, mono } from '@/app/fonts';
import '@/app/globals.css';
import ConsentBanner from '@/components/ui/ConsentBanner';
import GrainOverlay from '@/components/ui/GrainOverlay';
import LenisProvider from '@/components/ui/LenisProvider';
import Nav from '@/components/ui/Nav';
import ProgressScrubber from '@/components/ui/ProgressScrubber';
import RevealObserver from '@/components/ui/RevealObserver';
import SiteAnalytics from '@/components/ui/SiteAnalytics';
import StyledJsxRegistry from '@/components/ui/StyledJsxRegistry';
import { blogHome } from '@/lib/blog';
import { GA_ID } from '@/lib/consent';
import { BUILDER_PATH } from '@/lib/site';
import { getDictionary, HOME_PATH, LANGUAGES, type Locale } from '@/lib/i18n';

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
    // suppressHydrationWarning: the script below adds data-device to <html>
    // before React hydrates it.
    <html
      suppressHydrationWarning
      lang={locale}
      dir={LANGUAGES[locale].dir}
      className={`${display.variable} ${body.variable} ${mono.variable}${fonts ? ` ${fonts.className}` : ''}`}
      style={fonts?.style}
    >
      <body className="bg-bg text-ink antialiased">
        {/* Flags an Android phone before the first paint, so the store
            buttons show Google Play from the start (globals.css, "Store
            buttons"); the same test as lib/device.ts. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "if(/android/i.test(navigator.userAgent))document.documentElement.setAttribute('data-device','android')",
          }}
        />
        <StyledJsxRegistry>
          <LenisProvider>
            <Nav
              t={getDictionary(locale).chrome}
              cta={getDictionary(locale).cta}
              locale={locale}
              homePath={HOME_PATH[locale]}
              builderPath={BUILDER_PATH[locale]}
              blogPath={blogHome(locale)}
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
