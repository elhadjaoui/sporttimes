// Homepage section 4 (components/sections/BuilderTeaser.tsx): the way in
// to the lineup builder, shown as the matchday graphic it makes.
const builderTeaser = {
  progressLabel: 'Lineup builder',
  label: 'Lineup builder · no app needed',
  headline: 'Paste the names. Post the lineup.',
  body: 'Copy the list from the group chat and paste it. We pick the format, split fair teams and make a matchday graphic worth posting.',
  // The three numbered steps.
  steps: ['Paste', 'Shuffle', 'Share'],
  button: 'Make a lineup →',
  // The sample graphic (MatchdayGraphic). The players come from
  // screens.names: the first five for team A, the next five for team B.
  graphic: {
    teams: { a: 'Thursday FC', b: 'Bad Knees' },
    when: { day: 'Thursday', time: '19:00' },
    where: 'East Field',
    formatLabel: '5-a-side',
    matchday: 'Matchday',
    organisedOn: 'Organised on SPORTTIMES',
  },
} as const;

export default builderTeaser;
