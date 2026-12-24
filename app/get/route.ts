import { NextResponse, type NextRequest } from 'next/server';
import { storeLinkFor } from '@/lib/storeLink';

export const dynamic = 'force-dynamic';

// The QR codes' link (public/app-qr.svg): each phone opens its own store,
// Google Play on Android and the App Store on an iPhone. A computer gets
// the homepage.
export function GET(request: NextRequest) {
  const to = storeLinkFor(request.headers.get('user-agent') ?? '', 'qr');
  return NextResponse.redirect(to ?? new URL('/', request.url), 307);
}
