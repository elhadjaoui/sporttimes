// The first screen (components/sections/Hero.tsx). The App Store button
// and "Make a lineup" under the subheadline come from cta.ts.
const hero = {
  progressLabel: 'Welcome',
  // One item per line on phones; one line from 1024px. Lines never wrap.
  headline: ['Stop chasing.', 'Start playing.'],
  subheadline: 'Your weekly game, organised in one link.',
  // Read out for the three phones under the buttons: a match published
  // (start side), its lineup cycling through the screens (middle), and the
  // lineup ready to share (end side).
  phoneLabel: 'The SPORTTIMES app: a match published, its lineup, and the lineup ready to share',
  // The chips floating around the phones from 1024px (decoration, hidden
  // from screen readers). `in` follows a lime tick.
  chips: {
    in: 'Amin is in',
    when: '⚽ Thursday 19:00 · East Field',
    full: '🔥 10/10',
  },
} as const;

export default hero;
