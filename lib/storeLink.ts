import { APP_STORE_URL, appStoreUrl } from '@/lib/appStore';
import { storeFor, type Store } from '@/lib/device';
import { PLAY_STORE_URL, playStoreUrl } from '@/lib/playStore';

// Where a link that leaves for "the store" sends this visitor: their
// phone's own store, tagged with the campaign. Null for a computer.
export function storeLinkFor(userAgent: string, campaign: string): string | null {
  const store = storeFor(userAgent);
  if (store === 'google') return playStoreUrl(campaign);
  if (store === 'apple') return appStoreUrl(campaign);
  return null;
}

// A link written with a store's plain address (in an article, say), tagged
// with the campaign. Null for a link to anywhere else.
export function tagStoreLink(
  href: string,
  campaign: string
): { store: Store; href: string } | null {
  if (href === APP_STORE_URL) return { store: 'apple', href: appStoreUrl(campaign) };
  if (href === PLAY_STORE_URL) return { store: 'google', href: playStoreUrl(campaign) };
  return null;
}
