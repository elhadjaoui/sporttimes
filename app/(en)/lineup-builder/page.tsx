import { BuilderRoute, builderMetadata, type BuilderSearchParams } from '@/components/builder/routes';

type Props = { searchParams: BuilderSearchParams };

export function generateMetadata({ searchParams }: Props) {
  return builderMetadata('en', searchParams);
}

export default function Page({ searchParams }: Props) {
  return <BuilderRoute locale="en" searchParams={searchParams} />;
}
