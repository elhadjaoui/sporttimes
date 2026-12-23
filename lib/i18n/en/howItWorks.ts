// How it works (components/sections/HowItWorks.tsx): one step per phone,
// in order. `phone` is read out for that step's phone.
const howItWorks = {
  progressLabel: 'How it works',
  label: 'How it works',
  headline: { before: 'Three steps. ', accent: 'One link.' },
  note: 'No more counting thumbs-up. The app keeps the lineup; the group chat keeps the banter.',
  // The steps row's name for screen readers: it scrolls on narrow screens.
  stepsLabel: 'How it works, three steps',
  steps: [
    {
      title: 'Create your community.',
      body: 'Invite everyone with one link.',
      phone: 'The SPORTTIMES app right after creating a community, with an Invite Members button',
    },
    {
      title: 'Publish the match.',
      body: 'The lineup fills itself.',
      phone: 'A match in the SPORTTIMES app: venue, time, community, format and the lineup on a pitch',
    },
    {
      title: 'Share it in the group chat.',
      body: 'Everyone knows who’s in.',
      phone: 'The screen for sharing a match lineup, with a Share button',
    },
  ],
} as const;

export default howItWorks;
