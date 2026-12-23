import localFont from 'next/font/local';

// Self-hosted copies of the Google Fonts files (latin subset, variable
// weight). Fetching them from Google at build time failed now and then,
// when Google answered with font URLs Next.js 14 can't parse.
// The display face is Anton, which only has weight 400: never ask it
// for bold (the browser would fake it). Arabic pages ask Cairo for 900
// through --display-weight (globals.css).
export const display = localFont({
  src: [
    {
      path: './fonts/anton-latin-ext.woff2',
      weight: '400',
      style: 'normal',
    },
    {
      path: './fonts/anton-latin.woff2',
      weight: '400',
      style: 'normal',
    },
  ],
  variable: '--font-display',
  display: 'swap',
  adjustFontFallback: false,
  fallback: ['Impact', 'Arial Narrow', 'Inter Fallback'],
});

export const body = localFont({
  src: './fonts/inter-latin.woff2',
  weight: '100 900',
  variable: '--font-body',
  display: 'swap',
  adjustFontFallback: false,
  fallback: ['Inter Fallback'],
});

export const mono = localFont({
  src: './fonts/jetbrains-mono-latin.woff2',
  weight: '100 800',
  variable: '--font-mono',
  display: 'swap',
  adjustFontFallback: false,
  fallback: ['JetBrains Mono Fallback'],
});
