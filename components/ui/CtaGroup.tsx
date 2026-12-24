'use client';

import AppStoreButton from '@/components/ui/AppStoreButton';
import AppStoreQr from '@/components/ui/AppStoreQr';
import BuilderButton from '@/components/ui/BuilderButton';
import { useDevice } from '@/hooks/useDevice';
import type { CtaLocation } from '@/lib/analytics';
import type { Dictionary } from '@/lib/i18n';

// The closing's calls to action, on lime: one centred row with the App Store
// button (black) and "Make a lineup →". Desktop visitors also get the QR code
// at the start of the row. The server renders the iPhone version, so search engines and the
// first paint get the App Store link; useDevice switches it after load.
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
  const app = (
    <AppStoreButton
      location={location}
      label={t.appStore}
      lines={[t.appStoreTop, t.appStoreBottom]}
      tone="dark"
    />
  );
  const builder = <BuilderButton location={location} href={builderPath} label={t.makeLineup} />;

  return (
    <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-x-6 gap-y-5">
      {device === 'desktop' && <AppStoreQr t={t} location="qr" />}
      {app}
      {builder}
    </div>
  );
}
