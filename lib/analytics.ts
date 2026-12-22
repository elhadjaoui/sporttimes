import { track } from '@vercel/analytics';
import { trackGA } from '@/lib/consent';

// Beta funnel events for Vercel Web Analytics, and for Google Analytics when
// the visitor accepted cookies. Event properties must never carry personal
// data such as emails or names.

export type BetaButtonLocation =
  | 'hero'
  | 'footer'
  | 'not_found'
  | 'invite'
  | 'blog'
  | 'download';

export function trackBetaClick(location: BetaButtonLocation) {
  track('beta_click', { location });
  trackGA('beta_click', { location });
}

export function trackWaitlistSubmit(source: string) {
  track('waitlist_submit', { source });
  trackGA('waitlist_submit', { source });
}
