export type Device = 'ios' | 'android' | 'desktop';

// Which buttons a visitor gets (components/ui/CtaGroup.tsx). iPadOS asks
// for desktop sites and reports a Mac, so a Mac with a touch screen is an
// iPad.
export function detectDevice(userAgent: string, maxTouchPoints = 0): Device {
  if (/android/i.test(userAgent)) return 'android';
  if (/iphone|ipad|ipod/i.test(userAgent)) return 'ios';
  if (/macintosh/i.test(userAgent) && maxTouchPoints > 1) return 'ios';
  return 'desktop';
}

export type Store = 'apple' | 'google';

// The store a phone installs from, for the links that leave the site for
// one (app/get, app/beta): null for a computer. On the server there is no
// touch count, so an iPad, which reports a Mac, goes with the Macs to the
// App Store page.
export function storeFor(userAgent: string): Store | null {
  if (/android/i.test(userAgent)) return 'google';
  if (/iphone|ipad|ipod|macintosh/i.test(userAgent)) return 'apple';
  return null;
}
