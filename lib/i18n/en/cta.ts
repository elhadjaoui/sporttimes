// The buttons that send visitors to the App Store, the lineup builder or
// the Android waitlist (components/ui/CtaGroup.tsx and the pages that use
// one button on its own).
const cta = {
  appStore: 'Download on the App Store',
  builder: 'Try the lineup builder',
  waitlist: 'Join the Android waitlist',
  // Beside the QR code desktop visitors see.
  qrLabel: 'Scan with your iPhone camera',
  qrAlt: 'QR code to SPORTTIMES on the App Store',
  // The line under the buttons; the link goes to the waitlist.
  free: { before: 'Free. Android coming:', link: 'join the waitlist', after: '' },
} as const;

export default cta;
