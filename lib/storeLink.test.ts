import { describe, expect, it } from 'vitest';
import { appStoreUrl } from '@/lib/appStore';
import { playStoreUrl } from '@/lib/playStore';
import { storeLinkFor } from '@/lib/storeLink';

const ANDROID =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
const WINDOWS =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

describe('storeLinkFor', () => {
  it('opens Google Play on Android, tagged', () =>
    expect(storeLinkFor(ANDROID, 'qr')).toBe(playStoreUrl('qr')));
  it('opens the App Store on an iPhone, tagged', () =>
    expect(storeLinkFor(IPHONE, 'qr')).toBe(appStoreUrl('qr')));
  it('has no store for a computer', () => expect(storeLinkFor(WINDOWS, 'qr')).toBeNull());
  it('has no store without a user agent', () => expect(storeLinkFor('', 'qr')).toBeNull());
});
