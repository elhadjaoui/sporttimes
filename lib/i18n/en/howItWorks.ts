// How it works (components/sections/HowItWorks.tsx): four steps, each a
// big verb and a short tail, beside one phone whose screen follows the
// active step while small popups show what the step gives you.
const howItWorks = {
  progressLabel: 'How it works',
  label: 'How it works',
  // Shown on two lines: `before`, then `accent`.
  headline: { before: 'Four steps. ', accent: 'One link.' },
  // The list of steps, for screen readers.
  stepsLabel: 'How it works, four steps',
  // The round button beside the steps that stops them playing by
  // themselves (a toggle: pressed while they hold still).
  pause: 'Pause the steps',
  // `verb` shows in capitals; on phones only the verb shows (the tail is
  // still read out). `screen` is read out after each step: what the phone
  // and its popups show for it.
  steps: [
    {
      verb: 'Create',
      tail: 'your community',
      screen:
        'The SPORTTIMES app right after creating a community, with an Invite Members button. Beside it, the community’s invite link and 23 members joining.',
    },
    {
      verb: 'Create',
      tail: 'a match',
      screen:
        'A match in the SPORTTIMES app: place, time, community and format, with the lineup on a pitch. Beside it: East Field, Thursday at 19:00, 5-a-side.',
    },
    {
      verb: 'Publish',
      tail: 'the match',
      screen:
        'The match in the SPORTTIMES app with its lineup full, 10 of 10. Beside it, players saying they’re in one by one: Amin, Salma, Nabil.',
    },
    {
      verb: 'Share',
      tail: 'the lineup',
      screen:
        'The screen for sharing the lineup, with a Share button. Beside it, the lineup posted in a WhatsApp group, with reactions.',
    },
  ],
  // The popups around the phone (decorative, in the page's language).
  popups: {
    // Step 1: the community's invite link, and people joining.
    link: 'sporttimes.app/c/the-campus',
    avatars: ['YA', 'SA', 'NA'],
    joined: { count: '+23', label: 'joined' },
    // Step 2: what the organiser sets.
    place: '📍 East Field',
    time: 'Thursday · 19:00',
    format: '5-a-side',
    // Step 3: players confirming, then the lineup full.
    confirmed: ['Amin is in', 'Salma is in', 'Nabil is in'],
    sticker: { number: '10/10', caption: 'Lineup full. Nobody chased.' },
    // Step 4: the lineup landing in the group chat. `day` and `time` are
    // the mini matchday graphic in the message (day shown in capitals).
    chat: { day: 'Thu', time: '19:00', message: 'Lineup for Thursday ⚽' },
  },
} as const;

export default howItWorks;
