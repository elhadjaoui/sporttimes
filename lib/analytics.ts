import { track } from '@vercel/analytics';
import { trackGA } from '@/lib/consent';
import { detectDevice } from '@/lib/device';

// Site events, sent to Vercel Web Analytics and, for visitors who accepted
// cookies, to Google Analytics. PostHog takes the same names in a later
// round. Every event carries the page's language and the visitor's device;
// properties never carry personal data such as emails or names.

// Where a button sits. It is also the App Store campaign tag
// (lib/appStore.ts), so keep the values short.
export type CtaLocation =
  | 'hero'
  | 'builder_teaser'
  | 'closing'
  | 'footer'
  | 'blog'
  | 'not_found'
  | 'invite'
  | 'builder'
  | 'qr';

function send(name: string, props: Record<string, string>) {
  const all = {
    ...props,
    language: document.documentElement.lang,
    device: detectDevice(navigator.userAgent, navigator.maxTouchPoints),
  };
  track(name, all);
  trackGA(name, all);
}

export function trackAppStoreClick(location: CtaLocation) {
  send('app_store_click', { location });
}

export function trackBuilderClick(location: CtaLocation) {
  send('builder_click', { location });
}

export function trackWaitlistSignup(source: string) {
  send('waitlist_signup', { source });
}

export function trackFilmPlay() {
  send('film_play', {});
}

// `number` is the question's place in the FAQ, from 1.
export function trackFaqOpen(number: number) {
  send('faq_open', { number: String(number) });
}

// How a builder lineup left the page: its link, or the PNG.
export function trackLineupShare(method: 'link' | 'image') {
  send('lineup_share', { method });
}

// The beta buttons' event, until they are gone.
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
