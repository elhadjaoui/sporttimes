import { BuilderRoute, builderMetadata, type BuilderSearchParams } from '@/components/builder/routes';

type Props = { searchParams: BuilderSearchParams };

export function generateMetadata({ searchParams }: Props) {
  return builderMetadata('ar', searchParams);
}

export default function Page({ searchParams }: Props) {
  return <BuilderRoute locale="ar" searchParams={searchParams} />;
}
