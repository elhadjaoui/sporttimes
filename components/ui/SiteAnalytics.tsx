'use client';

import { Analytics } from '@vercel/analytics/next';
import { withoutLineup } from '@/lib/consent';

// Vercel Web Analytics without the builder's ?l=, which holds player names.
export default function SiteAnalytics() {
  return (
    <Analytics beforeSend={(event) => ({ ...event, url: withoutLineup(event.url) })} />
  );
}
