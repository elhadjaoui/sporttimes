'use client';

import type { ComponentProps } from 'react';
import { Analytics } from '@vercel/analytics/next';
import { withoutLineup } from '@/lib/consent';

type Event = Parameters<NonNullable<ComponentProps<typeof Analytics>['beforeSend']>>[0];

const beforeSend = (event: Event) => ({ ...event, url: withoutLineup(event.url) });

// Vercel Web Analytics without the builder's ?l=, which holds player names.
export default function SiteAnalytics() {
  return (
    <Analytics beforeSend={beforeSend} />
  );
}
