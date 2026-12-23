// The buttons that send visitors to the App Store, the lineup builder or
// the lineup builder (components/ui/CtaGroup.tsx and the pages that use
// one button on its own).
const cta = {
  appStore: 'Download on the App Store',
  builder: 'Try the lineup builder',
  // The button's two visible lines; appStore above is its accessible name.
  appStoreTop: 'Free on the',
  appStoreBottom: 'App Store',
  makeLineup: 'Make a lineup',
  // Beside the QR code desktop visitors see.
  qrLabel: 'Scan with your iPhone camera',
  qrAlt: 'QR code to SPORTTIMES on the App Store',
} as const;

export default cta;
