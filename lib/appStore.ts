// The app's App Store page. No country in the path, so each visitor lands
// on their own country's store.
export const APP_STORE_URL = 'https://apps.apple.com/app/id6763773577';

// The pt= value of a campaign link (App Store Connect → App Analytics →
// Acquisition → Campaigns). Empty until the founder sends it: the links
// then go out without campaign parameters.
//
// public/app-store-qr.svg encodes appStoreUrl('qr'). After setting the
// token, regenerate it with:
//   npx --yes qrcode@1.5.4 -t svg -q 1 -o public/app-store-qr.svg '<appStoreUrl("qr")>'
export const APP_STORE_PROVIDER_TOKEN = '';

// The App Store link for one placement on the site (hero, closing, qr…),
// tagged so App Store Connect shows which installs the website brought.
export function appStoreUrl(
  campaign: string,
  token: string = APP_STORE_PROVIDER_TOKEN
): string {
  if (!token) return APP_STORE_URL;
  const params = new URLSearchParams({ pt: token, ct: `web-${campaign}`, mt: '8' });
  return `${APP_STORE_URL}?${params}`;
}
