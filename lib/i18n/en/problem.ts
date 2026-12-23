// The Problem section (components/sections/Problem.tsx): two receipts for
// the same community and the same week, four rows each. The group chat's
// has the longer header and the footnote. Rows read label, then value
// (components/sections/Receipt.tsx). No money rows, so no currency; only
// the Arabic page names a venue.
const problem = {
  progressLabel: 'The Problem',
  eyebrow: 'the problem',
  headline: {
    before: 'Matches die in the ',
    accent: 'chat',
    after: ', not on the pitch.',
  },
  // Labels the receipts as an example.
  sub: 'A typical week in a group chat.',
  chat: {
    label: 'Receipt from the group chat',
    header: ['The Campus ⚽ · Group chat', 'Sunday 5v5', '23 members · 1 organizer'],
    rows: [
      { label: 'Messages to get 10 in', value: '47' },
      { label: 'Dropouts after 22:00', value: '2' },
      { label: 'Arguments about teams', value: '1' },
      { label: 'Games cancelled this season', value: '4' },
    ],
    total: { label: 'Total', value: 'Your whole week' },
    footnote: 'Every week',
  },
  app: {
    label: 'Receipt from SPORTTIMES',
    header: ['The Campus · Community on SPORTTIMES', '23 members · joined with 1 link'],
    rows: [
      { label: 'Match published to members', value: '1 tap' },
      { label: 'Lineup shared to the chat', value: '10/10' },
      { label: 'Dropout', value: 'Spot reopens' },
      { label: 'Teams', value: 'Set on the pitch' },
    ],
    // The launch film's "30 seconds to kick-off".
    total: { label: 'Total', value: '30 seconds' },
  },
} as const;

export default problem;
