'use client';

import { trackAppStoreClick, type CtaLocation } from '@/lib/analytics';
import { appStoreUrl } from '@/lib/appStore';
import type { Dictionary } from '@/lib/i18n';

// Desktop visitors can't install from their computer: the QR code takes
// the App Store link to their phone. Clicking it opens the store page.
// public/app-store-qr.svg encodes appStoreUrl('qr') (see lib/appStore.ts).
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
      className="inline-flex items-center gap-4"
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
          src="/app-store-qr.svg"
          alt={t.qrAlt}
          width={84}
          height={84}
          style={{ display: 'block' }}
        />
      </span>
      <span
        className="font-mono uppercase"
        style={{
          fontSize: 11,
          lineHeight: 1.6,
          letterSpacing: '0.18em',
          color: 'rgba(245,245,240,0.65)',
          maxWidth: '18ch',
        }}
      >
        {t.qrLabel}
      </span>
    </a>
  );
}
