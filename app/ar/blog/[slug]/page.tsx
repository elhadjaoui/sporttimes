import {
  articleMetadata,
  articleParams,
  ArticleRoute,
} from '@/components/blog/routes';

type Props = { params: { slug: string } };

// Arabic slugs arrive percent-encoded, and next dev compares them with the
// decoded slugs from generateStaticParams, so with dynamicParams = false
// every article 404s there (next start and Vercel match them). An address
// that wasn't built is rendered on request instead: getArticle decodes it,
// and one that names no article still gets a 404.
export const dynamicParams = true;

export function generateStaticParams() {
  return articleParams('ar');
}

export function generateMetadata({ params }: Props) {
  return articleMetadata('ar', params.slug);
}

export default function Page({ params }: Props) {
  return <ArticleRoute locale="ar" slug={params.slug} />;
}
