'use client';

import { trackAppStoreClick, type CtaLocation } from '@/lib/analytics';
import { appStoreUrl } from '@/lib/appStore';
import type { Dictionary } from '@/lib/i18n';

// public/app-store-qr.svg encodes appStoreUrl('qr') (see lib/appStore.ts).
// The header's QR card (components/ui/Nav.tsx) shows it too.
export const APP_STORE_QR_SRC = '/app-store-qr.svg';

// Desktop visitors can't install from their computer: the QR code takes
// the App Store link to their phone. Clicking it opens the store page.
// `bare` shows the code alone, without the line beside it (the lime
// closing, where it sits in the row of buttons).
export default function AppStoreQr({
  t,
  location,
  bare = false,
}: {
  t: Dictionary['cta'];
  location: CtaLocation;
  bare?: boolean;
}) {
  return (
    <a
      href={appStoreUrl(location)}
      onClick={() => trackAppStoreClick(location)}
      className="qr-link inline-flex items-center gap-4"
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
          width={bare ? 72 : 84}
          height={bare ? 72 : 84}
          style={{ display: 'block' }}
        />
      </span>
      {!bare && (
        <span
          className="font-body"
          style={{
            fontSize: 13,
            lineHeight: 1.5,
            color: 'rgba(245,245,240,0.66)',
            maxWidth: '22ch',
          }}
        >
          {t.qrLabel}
        </span>
      )}
    </a>
  );
}
