'use client';

import AppStoreButton from '@/components/ui/AppStoreButton';
import AppStoreQr from '@/components/ui/AppStoreQr';
import BuilderButton from '@/components/ui/BuilderButton';
import MagneticButton from '@/components/ui/MagneticButton';
import { useDevice } from '@/hooks/useDevice';
import type { CtaLocation } from '@/lib/analytics';
import type { Dictionary } from '@/lib/i18n';

// A section's calls to action, by device:
//   iPhone, and the server render   App Store · lineup builder
//   Android                         lineup builder · Android waitlist
//   desktop                         QR code, then App Store · lineup builder
// The server renders the iPhone version, so search engines and the first
// paint get the App Store link; useDevice switches it after load.
export default function CtaGroup({
  t,
  location,
  builderPath,
  waitlistHref = '#download',
  showFree = true,
}: {
  t: Dictionary['cta'];
  location: CtaLocation;
  builderPath: string;
  // Where the waitlist links go: the closing section's form.
  waitlistHref?: string;
  // The "Free. Android coming" line under the buttons.
  showFree?: boolean;
}) {
  const device = useDevice();

  return (
    <div>
      {device === 'desktop' && (
        <div style={{ marginBottom: 20 }}>
          <AppStoreQr t={t} location="qr" />
        </div>
      )}
      <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
        {device === 'android' ? (
          <>
            <BuilderButton location={location} href={builderPath} label={t.builder} variant="primary" />
            <MagneticButton href={waitlistHref} variant="ghost" className="justify-center">
              {t.waitlist}
            </MagneticButton>
          </>
        ) : (
          <>
            <AppStoreButton location={location} label={t.appStore} />
            <BuilderButton location={location} href={builderPath} label={t.builder} />
          </>
        )}
      </div>
      {showFree && device !== 'android' && (
        <p className="font-body text-ink/65 text-sm mt-4">
          {t.free.before}{' '}
          <a href={waitlistHref} className="text-lime underline underline-offset-2">
            {t.free.link}
          </a>
          {t.free.after}
        </p>
      )}
    </div>
  );
}
