import type { Dictionary } from '@/lib/i18n';

// public/app-qr.svg encodes https://www.sporttimes.app/get, which opens
// the phone's own store (app/get/route.ts). Regenerate it with:
//   npx --yes qrcode@1.5.4 -t svg -q 1 -o public/app-qr.svg 'https://www.sporttimes.app/get'
// The header's QR card (components/ui/Nav.tsx) shows it too.
export const APP_QR_SRC = '/app-qr.svg';

// Desktop visitors can't install from their computer: the QR code takes
// the app to their phone, iPhone or Android. Just an image: a click on a
// computer has no store to open.
export default function AppQr({ t }: { t: Dictionary['cta'] }) {
  return (
    <span
      className="inline-flex"
      style={{ padding: 6, borderRadius: 12, background: '#F5F5F0' }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={APP_QR_SRC}
        alt={t.qrAlt}
        width={72}
        height={72}
        style={{ display: 'block' }}
      />
    </span>
  );
}
