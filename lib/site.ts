import type { Locale } from '@/lib/i18n/languages';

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
export const CONTACT_EMAIL = 'contact@sporttimes.app';
// When each legal page last changed: the page prints it and the sitemap
// gives it to search engines. Change it whenever you edit that page.
export const TERMS_UPDATED = '2026-12-22';
export const PRIVACY_UPDATED = '2026-12-18';
