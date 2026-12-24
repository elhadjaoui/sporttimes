'use client';

import AppQr from '@/components/ui/AppQr';
import BuilderButton from '@/components/ui/BuilderButton';
import StoreButtons from '@/components/ui/StoreButton';
import { useDevice } from '@/hooks/useDevice';
import type { CtaLocation } from '@/lib/analytics';
import type { Dictionary } from '@/lib/i18n';

// The closing's calls to action, on lime: one centred row with the store
// buttons (black: the visitor's own, both from 1024px) and "Make a lineup →".
// Desktop visitors also get the QR code at the start of the row; the server
// renders without it, and useDevice adds it after load.
export default function CtaGroup({
  t,
  location,
  builderPath,
}: {
  t: Dictionary['cta'];
  location: CtaLocation;
  builderPath: string;
}) {
  const device = useDevice();
  const app = <StoreButtons location={location} cta={t} tone="dark" pair />;
  const builder = <BuilderButton location={location} href={builderPath} label={t.makeLineup} />;

  return (
    <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-x-6 gap-y-5">
      {device === 'desktop' && <AppQr t={t} />}
      {app}
      {builder}
    </div>
  );
}
