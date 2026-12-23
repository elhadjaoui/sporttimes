// The launch film (components/sections/Film.tsx): a poster that plays the
// film in place.
const film = {
  progressLabel: 'The Film',
  label: 'The launch film · 1:33',
  // accent is lime. 30 seconds is how long it takes to organise a match in
  // the app, not the film's length.
  headline: {
    before: '30 seconds to ',
    accent: 'kick-off.',
  },
  youtube: 'Watch on YouTube ↗',
  videoLabel: 'SPORTTIMES launch film',
  // The poster button, read out.
  play: 'Play the SPORTTIMES launch film',
  watch: 'Watch the film',
  // {runtime} is the timecode, e.g. 01:33.
} as const;

export default film;
