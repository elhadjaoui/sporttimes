// Google Analytics, loaded only once a visitor accepts cookies: the CNIL
// requires asking first. With NEXT_PUBLIC_GA_ID unset (local development)
// nothing loads and the banner never shows.
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

// An address without the builder's ?l=: it holds player names, which
// analytics must not receive. An address with no ?l= comes back as it
// was, and a relative one stays relative.
const DUMMY_ORIGIN = 'https://dummy.invalid';

export function hasLineup(href: string): boolean {
  try {
    return new URL(href, DUMMY_ORIGIN).searchParams.has('l');
  } catch {
    return false;
  }
}

export function withoutLineup(href: string): string {
  if (!hasLineup(href)) return href;
  try {
    const url = new URL(href, DUMMY_ORIGIN);
    url.searchParams.delete('l');
    if (url.origin === DUMMY_ORIGIN && !/^[a-z][a-z\d+.-]*:|^\/\//i.test(href)) {
      return url.pathname + url.search + url.hash;
    }
    return url.toString();
  } catch {
    return href;
  }
}

export type Consent = 'granted' | 'denied';

const STORAGE_KEY = 'sporttimes-consent';
// The CNIL asks sites to ask again after about six months, and to keep
// analytics cookies no longer than 13.
const ASK_AGAIN_MS = 182 * 24 * 60 * 60 * 1000;
const COOKIE_EXPIRES_S = 395 * 24 * 60 * 60;
const OPEN_EVENT = 'sporttimes:open-consent';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    [disable: `ga-disable-${string}`]: boolean | undefined;
  }
}

// The visitor's choice, or null when they haven't made one (or it expired).
export function readConsent(): Consent | null {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    if (
      (saved?.value === 'granted' || saved?.value === 'denied') &&
      Date.now() - saved.at < ASK_AGAIN_MS
    ) {
      return saved.value;
    }
  } catch {
    // Storage blocked or the value corrupt: ask again.
  }
  return null;
}

export function saveConsent(value: Consent) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ value, at: Date.now() })
    );
  } catch {
    // Storage blocked: the banner shows again on the next page load.
  }
}

export function startAnalytics() {
  if (!GA_ID) return;
  window[`ga-disable-${GA_ID}`] = false;
  // Accepted again after declining on this page: GA is already loaded.
  if (window.gtag) {
    window.gtag('consent', 'update', { analytics_storage: 'granted' });
    return;
  }
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // gtag.js reads the arguments object itself, not an array.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  // Analytics only: nothing goes to Google's ad products.
  window.gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  window.gtag('js', new Date());
  // GA reads the address and the referrer itself; they are only replaced
  // when they carry a lineup, so client-side navigations keep their own.
  const config: Record<string, unknown> = { cookie_expires: COOKIE_EXPIRES_S };
  if (hasLineup(location.href)) config.page_location = withoutLineup(location.href);
  if (document.referrer && hasLineup(document.referrer)) {
    config.page_referrer = withoutLineup(document.referrer);
  }
  window.gtag('config', GA_ID, config);
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(script);
}

export function stopAnalytics() {
  if (!GA_ID) return;
  window[`ga-disable-${GA_ID}`] = true;
  window.gtag?.('consent', 'update', { analytics_storage: 'denied' });
  // Delete the cookies GA already set (_ga, _ga_<id>). GA puts them on the
  // widest domain it can, so try this host and each parent domain.
  const names = document.cookie
    .split(';')
    .map((cookie) => cookie.split('=')[0].trim())
    .filter((name) => name === '_ga' || name.startsWith('_ga_'));
  const labels = location.hostname.split('.');
  for (const name of names) {
    document.cookie = `${name}=; Max-Age=0; path=/`;
    for (let i = 0; i < labels.length - 1; i++) {
      const domain = labels.slice(i).join('.');
      document.cookie = `${name}=; Max-Age=0; path=/; domain=.${domain}`;
    }
  }
}

// Shows the banner again, so a visitor can change their mind.
export function openConsent() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

export function onOpenConsent(listener: () => void) {
  window.addEventListener(OPEN_EVENT, listener);
  return () => window.removeEventListener(OPEN_EVENT, listener);
}

// Sends an event to GA when the visitor has accepted; otherwise does nothing.
export function trackGA(name: string, params: Record<string, string>) {
  window.gtag?.('event', name, params);
}
