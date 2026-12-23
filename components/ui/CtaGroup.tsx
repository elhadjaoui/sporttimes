'use client';

import AppStoreButton from '@/components/ui/AppStoreButton';
import AppStoreQr from '@/components/ui/AppStoreQr';
import BuilderButton from '@/components/ui/BuilderButton';
import { useDevice } from '@/hooks/useDevice';
import type { CtaLocation } from '@/lib/analytics';
import type { Dictionary } from '@/lib/i18n';

// A section's calls to action: the App Store button and "Make a lineup →".
// Desktop visitors also get the QR code: above the buttons, or, on lime
// (`onLime`), at the start of one centred row with a black App Store
// button. The server renders the iPhone version, so search engines and the
// first paint get the App Store link; useDevice switches it after load.
export default function CtaGroup({
  t,
  location,
  builderPath,
  onLime = false,
}: {
  t: Dictionary['cta'];
  location: CtaLocation;
  builderPath: string;
  onLime?: boolean;
}) {
  const device = useDevice();
  const app = (
    <AppStoreButton
      location={location}
      label={t.appStore}
      lines={[t.appStoreTop, t.appStoreBottom]}
      tone={onLime ? 'dark' : 'lime'}
    />
  );
  const builder = <BuilderButton location={location} href={builderPath} label={t.makeLineup} />;

  if (onLime) {
    return (
      <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-x-6 gap-y-5">
        {device === 'desktop' && <AppStoreQr t={t} location="qr" bare />}
        {app}
        {builder}
      </div>
    );
  }

  return (
    <div>
      {device === 'desktop' && (
        <div style={{ marginBottom: 20 }}>
          <AppStoreQr t={t} location="qr" />
        </div>
      )}
      <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-x-6 gap-y-4">
        {app}
        {builder}
      </div>
    </div>
  );
}
