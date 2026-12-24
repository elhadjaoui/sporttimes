import localFont from 'next/font/local';

// Self-hosted copies of the Google Fonts files (latin subset, variable
// weight). Fetching them from Google at build time failed now and then,
// when Google answered with font URLs Next.js 14 can't parse.
// The display face is Anton, which only has one weight. It is declared
// as covering 400–900 so the browser never fakes a bold: Arabic pages ask
// for 900 (--display-weight in globals.css) to get Cairo Black, and the
// Latin words in their headlines still get plain Anton. The latin subset
// has every French letter (é, ç, œ…).
export const display = localFont({
  src: './fonts/anton-latin.woff2',
  weight: '400 900',
  style: 'normal',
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

// Only the receipts (below the fold) and the blog's tables use it: not
// preloaded, so it never competes with the hero's first screen.
export const mono = localFont({
  src: './fonts/jetbrains-mono-latin.woff2',
  weight: '100 800',
  variable: '--font-mono',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  fallback: ['JetBrains Mono Fallback'],
});
