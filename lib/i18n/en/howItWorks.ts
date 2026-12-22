// How it works (components/sections/HowItWorks.tsx): one step per phone,
// in order. `phone` is read out for that step's phone.
const howItWorks = {
  progressLabel: 'How it works',
  eyebrow: 'How it works',
  headline: 'Create. Publish. Share.',
  steps: [
    {
      title: 'Create your community.',
      body: 'Invite everyone with one link.',
      phone: 'A community in the app: its members, the next match and an Invite button',
    },
    {
      title: 'Publish the match.',
      body: 'The lineup fills itself.',
      phone: 'A 5v5 lineup in the app with 7 of 10 spots filled',
    },
    {
      title: 'Share it in the group chat.',
      body: 'Everyone knows who’s in.',
      phone: 'The lineup shared in a group chat, with players replying',
    },
  ],
} as const;

export default howItWorks;
