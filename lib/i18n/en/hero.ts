const hero = {
  progressLabel: 'Welcome',
  eyebrow: 'Made for the one who organizes · and everyone who plays',
  // One item per line of the headline.
  headline: ['Stop chasing.', 'Start playing.'],
  subheadline: "The easiest way to run your community's weekly games.",
  lede: "See who's playing before anyone turns up.",
  joinBeta: 'Join the iOS beta ↗',
  seeHow: 'See how it works',
  android: {
    before: 'iOS only for now. On Android?',
    link: 'Join the waitlist',
    after: '.',
  },
  scroll: 'Scroll to explore',
} as const;

export default hero;
