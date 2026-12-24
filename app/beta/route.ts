import { NextResponse } from 'next/server';
import { appStoreUrl } from '@/lib/appStore';

export const dynamic = 'force-dynamic';

// The old beta link lives on in ads, posts and printed QR codes: it now
// opens the App Store.
export function GET() {
  return NextResponse.redirect(appStoreUrl('beta'), 307);
}
