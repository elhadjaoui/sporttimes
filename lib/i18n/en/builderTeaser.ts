// Homepage section 4 (components/sections/BuilderTeaser.tsx): the way in
// to the lineup builder, shown as the matchday poster it makes.
const builderTeaser = {
  progressLabel: 'Lineup builder',
  label: 'Lineup builder · no app needed',
  headline: { before: 'Your lineup, ', accent: 'poster-ready.' },
  body: 'Pick the format, drop in the names, send the poster to the group chat. Free, no account.',
  button: 'Make a lineup →',
  // The white tag on the poster's corner.
  tag: 'Made in 20 seconds',
  // The sample poster: title, the two teams, the line under the pitch.
  poster: {
    title: { before: 'Starting ', accent: 'lineup' },
    teams: { a: 'Thursday FC', b: 'Bad Knees United', vs: 'vs' },
    footer: 'Thursday · 19:00 · Pitch 2',
  },
} as const;

export default builderTeaser;
