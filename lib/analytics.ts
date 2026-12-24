import { track } from '@vercel/analytics';
import { trackGA } from '@/lib/consent';
import { detectDevice } from '@/lib/device';

// Site events, sent to Vercel Web Analytics and, for visitors who accepted
// cookies, to Google Analytics. PostHog takes the same names in a later
// round. Every event carries the page's language and the visitor's device;
// properties never carry personal data such as emails or names.

// Where a button sits. It is also the stores' campaign tag
// (lib/appStore.ts, lib/playStore.ts), so keep the values short.
export type CtaLocation =
  | 'nav'
  | 'menu'
  | 'hero'
  | 'builder_teaser'
  | 'story'
  | 'closing'
  | 'footer'
  | 'blog'
  | 'not_found'
  | 'invite'
  | 'builder'
  | 'qr'
  | 'sticky_bar'
  | 'builder_after_share';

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

export function trackPlayStoreClick(location: CtaLocation) {
  send('play_store_click', { location });
}

export function trackBuilderClick(location: CtaLocation) {
  send('builder_click', { location });
}

export function trackFilmPlay() {
  send('film_play', {});
}

// `number` is the question's place in the FAQ, from 1.
export function trackFaqOpen(number: number) {
  send('faq_open', { number: String(number) });
}

// How a builder lineup left the page: the image through the phone's share
// sheet, the image downloaded, the text for WhatsApp, or the link (copied
// or shared).
export type LineupShareMethod = 'image' | 'download' | 'whatsapp' | 'link';

export function trackLineupShare(method: LineupShareMethod) {
  send('lineup_share', { method });
}
