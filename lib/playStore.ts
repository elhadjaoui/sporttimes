// The app's Google Play page. Google Play picks the visitor's language and
// country itself.
export const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=app.sporttimes.android';

// The Google Play link for one placement on the site (hero, closing, qr…),
// tagged like the App Store links (lib/appStore.ts): Google Play hands the
// referrer's utm_ values to Play Console, which shows which installs the
// website brought.
export function playStoreUrl(campaign: string): string {
  const referrer = new URLSearchParams({
    utm_source: 'website',
    utm_campaign: `web-${campaign}`,
  });
  return `${PLAY_STORE_URL}&${new URLSearchParams({ referrer: referrer.toString() })}`;
}
