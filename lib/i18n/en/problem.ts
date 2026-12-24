// The Problem section (components/sections/Problem.tsx): two receipts for
// the same community and the same week, four rows each. Rows read label,
// then value (components/sections/Receipt.tsx). No money rows, so no
// currency; only the Arabic page names a venue.
const problem = {
  progressLabel: 'The Problem',
  label: 'The problem, and the fix',
  headline: {
    before: 'From group chat ',
    accent: 'to community.',
  },
  sub: 'In the chat, every match starts from zero: 47 messages, dropouts, no lineup. On SPORTTIMES your players join your community once. Then every match is one tap, and the lineup fills itself.',
  chat: {
    label: 'Receipt from the group chat',
    title: 'The group chat',
    meta: 'The Campus ⚽ · Sunday 5v5',
    rows: [
      { label: 'Messages to get 10 in', value: '47' },
      { label: 'Dropouts after 22:00', value: '2' },
      { label: 'Arguments about teams', value: '1' },
      { label: 'Games cancelled this season', value: '4' },
    ],
    total: { label: 'Total', value: 'Your week' },
  },
  app: {
    label: 'Receipt from SPORTTIMES',
    title: 'Your community',
    meta: 'The Campus on SPORTTIMES · 23 members',
    rows: [
      { label: 'Players joined', value: 'once, 1 link' },
      { label: 'Match published', value: '1 tap' },
      { label: 'Lineup', value: 'fills itself' },
      { label: 'Dropout', value: 'spot reopens' },
    ],
    // The launch film's "30 seconds to kick-off".
    total: { label: 'Total', value: '30 seconds' },
  },
} as const;

export default problem;
