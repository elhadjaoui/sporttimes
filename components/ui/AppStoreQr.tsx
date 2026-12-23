'use client';

import { trackAppStoreClick, type CtaLocation } from '@/lib/analytics';
import { appStoreUrl } from '@/lib/appStore';
import type { Dictionary } from '@/lib/i18n';

// public/app-store-qr.svg encodes appStoreUrl('qr') (see lib/appStore.ts).
// The header's QR card (components/ui/Nav.tsx) shows it too.
export const APP_STORE_QR_SRC = '/app-store-qr.svg';

// Desktop visitors can't install from their computer: the QR code takes
// the App Store link to their phone. Clicking it opens the store page.
export default function AppStoreQr({
  t,
  location,
}: {
  t: Dictionary['cta'];
  location: CtaLocation;
}) {
  return (
    <a
      href={appStoreUrl(location)}
      onClick={() => trackAppStoreClick(location)}
      className="qr-link inline-flex items-center"
    >
      <span
        style={{
          display: 'inline-flex',
          padding: 6,
          borderRadius: 12,
          background: '#F5F5F0',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={APP_STORE_QR_SRC}
          alt={t.qrAlt}
          width={72}
          height={72}
          style={{ display: 'block' }}
        />
      </span>
    </a>
  );
}
