import type { CSSProperties } from 'react';
import { body, display, mono } from '@/app/fonts';
import { arabicBody, arabicDisplay } from '@/app/ar/fonts';
import RootShell from '@/components/ui/RootShell';

// Each Latin font is paired with an Arabic one: Latin words (SPORTTIMES,
// WhatsApp, iOS) keep the brand fonts and Arabic letters fall through.
// Mono is the exception, explained below: its Arabic font comes first.
// The Arabic font goes right after the Latin font itself, before the
// Latin font's fallback: those fallback faces are Arial (globals.css),
// which has Arabic letters of its own and would take them first.
// Set inline on <html>, these win over the variables the Latin fonts'
// classes set, so every rule reading --font-display, --font-body or
// --font-mono picks the Arabic fonts up.
function withArabic(latin: string, arabic: string) {
  const [font, ...fallbacks] = latin.split(', ');
  return [font, arabic, ...fallbacks].join(', ');
}

const fonts = {
  className: `${arabicDisplay.variable} ${arabicBody.variable}`,
  style: {
    '--font-display': withArabic(
      display.style.fontFamily,
      arabicDisplay.style.fontFamily
    ),
    '--font-body': withArabic(body.style.fontFamily, arabicBody.style.fontFamily),
    // Mono labels take the Arabic font first: JetBrains Mono's spaces
    // are 0.6em, over twice an Arabic space, and would set Arabic words
    // far apart. Its Arabic subset has no Latin letters or digits, so
    // those still come from JetBrains Mono.
    '--font-mono': `${arabicBody.style.fontFamily}, ${mono.style.fontFamily}`,
  } as CSSProperties,
};

export default function ArabicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RootShell locale="ar" fonts={fonts}>
      {children}
    </RootShell>
  );
}
