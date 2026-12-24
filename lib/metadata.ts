import type { Metadata } from 'next';
import {
  type Article,
  articleImagePath,
  articlePath,
  BLOG_PATH,
} from '@/lib/blog';
import {
  HOME_PATH,
  LOCALES,
  languageAlternates,
  type Locale,
} from '@/lib/i18n';
import { APP_STORE_URL } from '@/lib/appStore';
import { PLAY_STORE_URL } from '@/lib/playStore';
import {
  CONTACT_EMAIL,
  INSTAGRAM_URL,
  LINKEDIN_URL,
  SITE_URL,
  TIKTOK_URL,
  YOUTUBE_URL,
} from '@/lib/site';

const OG_IMAGE_PATH = '/opengraph-image';

export const HOME_TITLE = "SPORTTIMES — Run your community's weekly games";
export const HOME_DESCRIPTION =
  "The easiest way to run your community's weekly games. Publish the match, watch the lineup fill, share it in your group chat. On the App Store.";

// The French homepage (app/fr/page.tsx).
export const HOME_TITLE_FR = 'SPORTTIMES — Le match hebdo de ta communauté, sans galère';
export const HOME_DESCRIPTION_FR =
  'Organise les matchs de ta communauté chaque semaine : publie le match, regarde la compo se remplir, partage-la dans le groupe. Sur l’App Store.';

// The Arabic homepage (app/ar/page.tsx).
export const HOME_TITLE_AR = 'SPORTTIMES — نظّم مباراة مجتمعك كل أسبوع، بلا عناء';
export const HOME_DESCRIPTION_AR =
  'أسهل طريقة لتنظيم مباريات مجتمعك كل أسبوع. انشر المباراة، وتابع التشكيلة وهي تكتمل، ثم شاركها في مجموعة الواتساب. متوفر على App Store.';

const HOME_DESCRIPTIONS: Record<Locale, string> = {
  en: HOME_DESCRIPTION,
  fr: HOME_DESCRIPTION_FR,
  ar: HOME_DESCRIPTION_AR,
};

const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const ORGANIZATION = {
  '@type': 'Organization',
  '@id': ORGANIZATION_ID,
  name: 'SPORTTIMES',
  url: SITE_URL,
  logo: `${SITE_URL}/screens/logo.png`,
  email: CONTACT_EMAIL,
  sameAs: [INSTAGRAM_URL, TIKTOK_URL, LINKEDIN_URL, YOUTUBE_URL],
};

// Tells search engines what SPORTTIMES is: the site and the ways people
// spell its name, the company and its profiles, and the iOS app and its
// App Store page. All three
// homepages carry it, each with its own description. No prices, ratings
// or reviews: the app has none to show yet.
export function homeStructuredData(locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        name: 'SPORTTIMES',
        alternateName: ['SportTimes', 'Sport Times'],
        url: SITE_URL,
        inLanguage: [...LOCALES],
        publisher: { '@id': ORGANIZATION_ID },
      },
      ORGANIZATION,
      {
        '@type': 'MobileApplication',
        '@id': `${SITE_URL}/#app`,
        name: 'SPORTTIMES',
        url: SITE_URL,
        description: HOME_DESCRIPTIONS[locale],
        applicationCategory: 'SportsApplication',
        operatingSystem: 'iOS, Android',
        installUrl: [APP_STORE_URL, PLAY_STORE_URL],
        downloadUrl: [APP_STORE_URL, PLAY_STORE_URL],
        publisher: { '@id': ORGANIZATION_ID },
      },
    ],
  };
}

// An article and where it sits: Home › Blog › the article. The company
// is both author and publisher.
export function articleStructuredData(
  article: Article,
  breadcrumb: { home: string; blog: string }
) {
  const url = `${SITE_URL}${articlePath(article.locale, article.slug)}`;
  const home = `${SITE_URL}${article.locale === 'en' ? '' : HOME_PATH[article.locale]}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: article.heading,
        description: article.description,
        inLanguage: article.locale,
        datePublished: article.published,
        dateModified: article.updated,
        url,
        mainEntityOfPage: url,
        image: `${SITE_URL}${articleImagePath(article.locale, article.slug)}`,
        author: { '@id': ORGANIZATION_ID },
        publisher: { '@id': ORGANIZATION_ID },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: breadcrumb.home, item: home },
          {
            '@type': 'ListItem',
            position: 2,
            name: breadcrumb.blog,
            item: `${SITE_URL}${BLOG_PATH[article.locale]}`,
          },
          { '@type': 'ListItem', position: 3, name: article.heading, item: url },
        ],
      },
      ORGANIZATION,
    ],
  };
}

// Every homepage lists every language version; English is the default
// for every other language.
export const HOME_LANGUAGES = languageAlternates(HOME_PATH);

// A page that sets its own openGraph or twitter object replaces the
// parent's entirely, so the shared image has to be listed on each page.
export function pageMetadata({
  path,
  title,
  description,
  image = OG_IMAGE_PATH,
  languages,
  feed,
  article,
}: {
  path: string;
  title: string;
  description: string;
  image?: string;
  languages?: Record<string, string>;
  // An RSS feed for this page's content.
  feed?: { title: string; url: string };
  // Publish and update dates (YYYY-MM-DD) for an article page.
  article?: { published: string; updated: string };
}): Metadata {
  return {
    title,
    description,
    alternates: {
      canonical: path,
      languages,
      types: feed && {
        'application/rss+xml': [{ title: feed.title, url: feed.url }],
      },
    },
    openGraph: {
      title,
      description,
      url: path,
      siteName: 'SPORTTIMES',
      images: [image],
      ...(article
        ? {
            type: 'article',
            publishedTime: article.published,
            modifiedTime: article.updated,
          }
        : { type: 'website' }),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
  };
}

// Invite links are personal and differ per invite: no canonical, not
// indexed, but they still need the shared image for chat previews.
export function inviteMetadata({
  title,
  description,
}: {
  title: string;
  description: string;
}): Metadata {
  return {
    title: `${title} — SPORTTIMES`,
    description,
    robots: { index: false, follow: false },
    openGraph: {
      title,
      description,
      type: 'website',
      siteName: 'SPORTTIMES',
      images: [OG_IMAGE_PATH],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [OG_IMAGE_PATH],
    },
  };
}
