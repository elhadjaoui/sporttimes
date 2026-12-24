import { BuilderRoute, builderMetadata, type BuilderSearchParams } from '@/components/builder/routes';

type Props = { searchParams: BuilderSearchParams };

export function generateMetadata({ searchParams }: Props) {
  return builderMetadata('fr', searchParams);
}

export default function Page({ searchParams }: Props) {
  return <BuilderRoute locale="fr" searchParams={searchParams} />;
}
