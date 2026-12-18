import {
  articleMetadata,
  articleParams,
  ArticleRoute,
} from '@/components/blog/routes';

type Props = { params: { slug: string } };

export const dynamicParams = false;

export function generateStaticParams() {
  return articleParams('ar');
}

export function generateMetadata({ params }: Props) {
  return articleMetadata('ar', params.slug);
}

export default function Page({ params }: Props) {
  return <ArticleRoute locale="ar" slug={params.slug} />;
}
