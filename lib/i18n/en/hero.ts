// The first screen (components/sections/Hero.tsx). The calls to action
// under the subheadline come from cta.ts.
const hero = {
  progressLabel: 'Welcome',
  eyebrow: 'For the one who organises, and everyone who plays',
  // One item per line of the headline. Lines never wrap.
  headline: ['Stop chasing.', 'Start playing.'],
  subheadline: 'Publish the match. Watch the lineup fill. Share it in the group chat.',
  // Read out for the phone beside the text, which cycles through these screens.
  // The lime sticker on the phone.
  sticker: { number: '10/10', caption: 'Lineup full. Nobody chased.' },
  phoneLabel: 'The SPORTTIMES app: a match published, its lineup, and the lineup ready to share',
} as const;

export default hero;
