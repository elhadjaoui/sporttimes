import { describe, expect, it } from 'vitest';
import { PLAY_STORE_URL, playStoreUrl } from '@/lib/playStore';

describe('playStoreUrl', () => {
  it('is the app’s Google Play page', () => {
    expect(PLAY_STORE_URL).toBe(
      'https://play.google.com/store/apps/details?id=app.sporttimes.android'
    );
  });

  it('tags the placement in the install referrer', () => {
    const url = new URL(playStoreUrl('hero'));
    expect(url.searchParams.get('id')).toBe('app.sporttimes.android');
    expect(url.searchParams.get('referrer')).toBe('utm_source=website&utm_campaign=web-hero');
  });
});
