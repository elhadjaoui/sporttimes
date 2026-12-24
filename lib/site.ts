import { HOME_PATH, type Locale } from '@/lib/i18n/languages';

export const SITE_URL = 'https://www.sporttimes.app';
export const INSTAGRAM_URL = 'https://www.instagram.com/sporttimes.app/';
export const TIKTOK_URL = 'https://www.tiktok.com/@sporttimes.app';
export const YOUTUBE_URL = 'https://www.youtube.com/@sporttimesapp';
export const LINKEDIN_URL = 'https://www.linkedin.com/company/sporttimesapp/';
// The lineup builder in each language.
export const BUILDER_PATH: Record<Locale, string> = {
  en: '/lineup-builder',
  fr: '/fr/createur-de-compo',
  ar: '/ar/lineup-builder',
};

// The page to open in another language, for the header's language menu.
// The homepage and the lineup builder exist in every language, so they
// lead to themselves (a shared lineup, ?l=…, to the empty builder); every
// other page leads to that language's homepage.
export function equivalentPath(pathname: string, to: Locale): string {
  const path = pathname.split(/[?#]/)[0].replace(/(.)\/+$/, '$1');
  const builders: string[] = Object.values(BUILDER_PATH);
  return builders.includes(path) ? BUILDER_PATH[to] : HOME_PATH[to];
}

export const CONTACT_EMAIL = 'contact@sporttimes.app';
// When each legal page last changed: the page prints it and the sitemap
// gives it to search engines. Change it whenever you edit that page.
export const TERMS_UPDATED = '2026-12-22';
export const PRIVACY_UPDATED = '2026-12-24';
// When the homepage and the lineup builder last changed (all three
// languages), for the sitemap. Change it whenever you edit that page.
export const HOME_UPDATED = '2026-12-24';
export const BUILDER_UPDATED = '2026-12-23';
