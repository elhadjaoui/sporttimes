import type { Metadata } from 'next';
import HomePage from '@/components/HomePage';
import { blogHome } from '@/lib/blog';
import { getDictionary } from '@/lib/i18n';
import {
  HOME_DESCRIPTION_AR,
  HOME_LANGUAGES,
  HOME_TITLE_AR,
  homeStructuredData,
  pageMetadata,
} from '@/lib/metadata';

export const metadata: Metadata = pageMetadata({
  path: '/ar',
  title: HOME_TITLE_AR,
  description: HOME_DESCRIPTION_AR,
  image: '/ar/opengraph-image',
  languages: HOME_LANGUAGES,
});

export default function Page() {
  return (
    <HomePage
      locale="ar"
      dict={getDictionary('ar')}
      structuredData={homeStructuredData('ar')}
      blogPath={blogHome('ar')}
    />
  );
}
