// The cookie banner: shown until a visitor accepts or declines Google
// Analytics, and again from the footer's Cookies link.
const consent = {
  title: 'Cookies',
  body: "Can we count your visit with Google Analytics? It sets cookies so we can see which pages people read. We don't use it for ads.",
  // Links to the privacy policy (English only).
  privacy: 'Privacy policy',
  decline: 'Decline',
  accept: 'Accept',
} as const;

export default consent;
