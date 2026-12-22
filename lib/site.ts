import type { Locale } from '@/lib/i18n/languages';

export const SITE_URL = 'https://www.sporttimes.app';
export const TESTFLIGHT_URL = 'https://testflight.apple.com/join/nzqBFXa8';
export const BETA_PATH = '/beta';
export const LAUNCH_LABEL = 'Q1 2027';
// The same date in French (T1 = premier trimestre) and Arabic (the first
// quarter). Change all three together.
export const LAUNCH_LABEL_FR = 'T1 2027';
export const LAUNCH_LABEL_AR = 'الربع الأول 2027';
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
export const TERMS_UPDATED = '2026-12-06';
export const PRIVACY_UPDATED = '2026-12-18';
