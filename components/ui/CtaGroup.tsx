'use client';

import AppStoreButton from '@/components/ui/AppStoreButton';
import AppStoreQr from '@/components/ui/AppStoreQr';
import BuilderButton from '@/components/ui/BuilderButton';
import { useDevice } from '@/hooks/useDevice';
import type { CtaLocation } from '@/lib/analytics';
import type { Dictionary } from '@/lib/i18n';

// A section's calls to action: the App Store button and "Make a lineup →".
// Desktop visitors also get the QR code above them. The server renders the
// iPhone version, so search engines and the first paint get the App Store
// link; useDevice switches it after load.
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

  return (
    <div>
      {device === 'desktop' && (
        <div style={{ marginBottom: 20 }}>
          <AppStoreQr t={t} location="qr" />
        </div>
      )}
      <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-x-6 gap-y-4">
        <AppStoreButton location={location} label={t.appStore} lines={[t.appStoreTop, t.appStoreBottom]} />
        <BuilderButton location={location} href={builderPath} label={t.makeLineup} />
      </div>
    </div>
  );
}
