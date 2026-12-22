// The launch film (components/sections/Film.tsx): a poster that plays the
// film in place.
const film = {
  progressLabel: 'The Film',
  eyebrow: 'the launch film',
  // first and accent never wrap; accent is lime. The component renders a
  // space between middle and accent. 30 seconds is how long it takes to
  // organise a match in the app, not the film's length.
  headline: {
    first: '30',
    middle: ' seconds to',
    accent: 'kick-off.',
  },
  sub: "Create the match, share the lineup, see who's in. The whole app, start to finish.",
  youtube: 'Watch on YouTube ↗',
  videoLabel: 'SPORTTIMES launch film',
  // The poster button, read out.
  play: 'Play the SPORTTIMES launch film',
  watch: 'Watch the film',
  // {runtime} is the timecode, e.g. 01:33.
  meta: '{runtime} · Sound on',
} as const;

export default film;
