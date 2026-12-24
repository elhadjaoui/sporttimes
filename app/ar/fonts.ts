import localFont from 'next/font/local';

// Arabic pages only: imported from app/ar/layout.tsx and nowhere else, so
// Next never preloads them on English and French pages. Self-hosted
// Arabic subsets of the Google Fonts files, variable weight. The body
// font is cut further, to the Arabic block (U+0600–06FF) and its
// presentation forms (U+FE70–FEFC), every layout feature kept: Google's
// subset also carries Urdu, Arabic Extended and ligature blocks the site
// never uses (166 KB → 70 KB, preloaded on every Arabic page). Command:
// pyftsubset NotoSansArabic.woff2 --flavor=woff2 --layout-features='*'
//   --unicodes=U+0000,U+000D,U+0020,U+00A0,U+0600-06FF,U+200C-200E,
//   U+2010-2011,U+FEFF,U+FE70-FE74,U+FE76-FEFC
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
