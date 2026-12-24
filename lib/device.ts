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
