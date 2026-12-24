import { appStoreUrl } from '@/lib/appStore';
import { storeFor } from '@/lib/device';
import { playStoreUrl } from '@/lib/playStore';

// Where a link that leaves for "the store" sends this visitor: their
// phone's own store, tagged with the campaign. Null for a computer.
export function storeLinkFor(userAgent: string, campaign: string): string | null {
  const store = storeFor(userAgent);
  if (store === 'google') return playStoreUrl(campaign);
  if (store === 'apple') return appStoreUrl(campaign);
  return null;
}
