import localFont from 'next/font/local';

// Arabic pages only: imported from app/ar/layout.tsx and nowhere else, so
// Next never preloads them on English and French pages. Self-hosted
// Arabic subsets of the Google Fonts files, variable weight.
export const arabicDisplay = localFont({
  src: '../fonts/cairo-arabic.woff2',
  weight: '200 1000',
  variable: '--font-display-ar',
  display: 'swap',
  adjustFontFallback: false,
});

export const arabicBody = localFont({
  src: '../fonts/noto-sans-arabic.woff2',
  weight: '100 900',
  variable: '--font-body-ar',
  display: 'swap',
  adjustFontFallback: false,
});
