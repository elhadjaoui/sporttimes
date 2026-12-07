// The Problem section (components/sections/Problem.tsx): two receipts for
// the same community and the same Sunday match. The group chat prints the
// long one, SPORTTIMES the short one; the difference in length is the
// point. Rows read label, then value (components/sections/Receipt.tsx).
const problem = {
  progressLabel: 'The Problem',
  eyebrow: 'the problem',
  headline: {
    before: 'Matches die in the ',
    accent: 'chat',
    after: ', not on the pitch.',
  },
  sub: "Here's what one match really costs your community.",
  chat: {
    label: 'Receipt from the group chat',
    header: [
      'The Campus ⚽ · Group chat',
      'Sunday 5v5 · Terrain Ibn Battouta',
      '23 members · 1 organizer',
    ],
    rows: [
      { label: 'Messages to get 10 in', value: '47' },
      { label: 'Calls to the venue', value: '3' },
      { label: 'Money chased', value: '120 dh' },
      { label: 'Dropouts after 22:00', value: '2' },
      { label: 'Arguments about teams', value: '1' },
      { label: 'Replacement found at 23:40', value: '1' },
    ],
    // What the chaos costs the whole community.
    extra: [
      { label: 'Games cancelled this season', value: '4' },
      { label: 'Members who drifted away', value: '3' },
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
      // Venue booking is on the roadmap; no date.
      { label: 'Venue & money', value: 'Coming' },
    ],
    // The launch film's "30 seconds to kick-off".
    total: { label: 'Total', value: '30 seconds' },
  },
} as const;

export default problem;
