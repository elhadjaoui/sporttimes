import { describe, expect, it } from 'vitest';
import { APP_STORE_URL, appStoreUrl } from '@/lib/appStore';

describe('appStoreUrl', () => {
  it('links to the app with no country in the path', () => {
    expect(APP_STORE_URL).toBe('https://apps.apple.com/app/id6763773577');
  });

  it('returns the bare link while there is no provider token', () => {
    expect(appStoreUrl('hero', '')).toBe(APP_STORE_URL);
  });

  it('tags the placement once there is a provider token', () => {
    expect(appStoreUrl('hero', '123456')).toBe(
      `${APP_STORE_URL}?pt=123456&ct=web-hero&mt=8`
    );
  });
});
