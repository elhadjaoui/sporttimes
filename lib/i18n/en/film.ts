// The launch film (components/sections/Film.tsx): the film's own title
// card, which plays the film in place.
const film = {
  progressLabel: 'The Film',
  // The section's heading, at the bottom of the title card.
  label: 'The launch film · 1:33',
  youtube: 'Watch on YouTube ↗',
  videoLabel: 'SPORTTIMES launch film',
  // The play button: its visible text, then its spoken name (which starts
  // with the visible text and names the film).
  watch: 'Watch the film',
  play: 'Watch the film: the SPORTTIMES launch film, 1:33',
} as const;

export default film;
