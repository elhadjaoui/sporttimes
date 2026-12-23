// The buttons that send visitors to the App Store or the lineup builder
// (components/ui/CtaGroup.tsx and the pages that use one button on its own).
const cta = {
  appStore: 'Download on the App Store',
  // The button's two visible lines; appStore above is its accessible name.
  appStoreTop: 'Free on the',
  appStoreBottom: 'App Store',
  makeLineup: 'Make a lineup',
  qrAlt: 'QR code to SPORTTIMES on the App Store',
} as const;

export default cta;
