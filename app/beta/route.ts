import { NextResponse, type NextRequest } from 'next/server';
import { appStoreUrl } from '@/lib/appStore';
import { storeLinkFor } from '@/lib/storeLink';

export const dynamic = 'force-dynamic';

// The old beta link lives on in ads, posts and printed QR codes: it now
// opens the visitor's own store, and the App Store page on a computer.
export function GET(request: NextRequest) {
  const ua = request.headers.get('user-agent') ?? '';
  return NextResponse.redirect(storeLinkFor(ua, 'beta') ?? appStoreUrl('beta'), 307);
}
