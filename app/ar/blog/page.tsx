import { blogIndexMetadata, BlogIndexRoute } from '@/components/blog/routes';

export const metadata = blogIndexMetadata('ar');

export default function Page() {
  return <BlogIndexRoute locale="ar" />;
}
