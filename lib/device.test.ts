import { describe, expect, it } from 'vitest';
import { detectDevice, storeFor } from '@/lib/device';

const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
const ANDROID =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const MAC =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15';
const WINDOWS =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

describe('detectDevice', () => {
  it('finds an iPhone', () => expect(detectDevice(IPHONE, 5)).toBe('ios'));
  it('finds an Android phone', () => expect(detectDevice(ANDROID, 5)).toBe('android'));
  it('treats a Mac as desktop', () => expect(detectDevice(MAC, 0)).toBe('desktop'));
  it('treats a touch "Mac" as an iPad', () => expect(detectDevice(MAC, 5)).toBe('ios'));
  it('treats Windows as desktop', () => expect(detectDevice(WINDOWS)).toBe('desktop'));
});

describe('storeFor', () => {
  it('sends an Android phone to Google Play', () => expect(storeFor(ANDROID)).toBe('google'));
  it('sends an iPhone to the App Store', () => expect(storeFor(IPHONE)).toBe('apple'));
  // An iPad asks for the desktop site and reports a Mac; the server can't
  // count touch points, and a Mac is better off on the App Store page too.
  it('sends a Mac or an iPad to the App Store', () => expect(storeFor(MAC)).toBe('apple'));
  it('has no store for a Windows computer', () => expect(storeFor(WINDOWS)).toBeNull());
});
