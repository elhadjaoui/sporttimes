import type { MetadataRoute } from 'next';
import {
  articleLanguages,
  articlePath,
  BLOG_PATH,
  blogLanguages,
  getArticles,
} from '@/lib/blog';
import { HOME_PATH, LOCALES, languageAlternates, type Locale } from '@/lib/i18n';
import { HOME_LANGUAGES } from '@/lib/metadata';
import {
  BUILDER_PATH,
  BUILDER_UPDATED,
  HOME_UPDATED,
  PRIVACY_UPDATED,
  SITE_URL,
  TERMS_UPDATED,
} from '@/lib/site';

const url = (path: string) => `${SITE_URL}${path === '/' ? '' : path}`;

// A page's language versions as absolute URLs, as its <head> lists them.
const alternates = (languages?: Record<string, string>) =>
  languages && {
    languages: Object.fromEntries(
      Object.entries(languages).map(([lang, path]) => [lang, url(path)])
    ),
  };

// Published articles only: drafts are never listed, even in previews.
function blogEntries(locale: Locale): MetadataRoute.Sitemap {
  const articles = getArticles(locale).filter((a) => !a.draft);
  if (articles.length === 0) return [];
  // The index changes whenever one of its articles does.
  const lastModified = articles.reduce(
    (latest, a) => (a.updated > latest ? a.updated : latest),
    articles[0].updated
  );
  return [
    {
      url: url(BLOG_PATH[locale]),
      lastModified,
      alternates: alternates(blogLanguages()),
    },
    ...articles.map((a) => ({
      url: url(articlePath(locale, a.slug)),
      lastModified: a.updated,
      alternates: alternates(articleLanguages(a)),
    })),
  ];
}

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...LOCALES.map((locale) => ({
      url: url(HOME_PATH[locale]),
      lastModified: HOME_UPDATED,
      alternates: alternates(HOME_LANGUAGES),
    })),
    ...LOCALES.map((locale) => ({
      url: url(BUILDER_PATH[locale]),
      lastModified: BUILDER_UPDATED,
      alternates: alternates(languageAlternates(BUILDER_PATH)),
    })),
    ...LOCALES.flatMap((locale) => blogEntries(locale)),
    { url: url('/privacy'), lastModified: PRIVACY_UPDATED },
    { url: url('/terms'), lastModified: TERMS_UPDATED },
  ];
}
