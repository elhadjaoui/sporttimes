// The FAQ (components/sections/FAQ.tsx), in display order. Answers quote
// the app's own labels (+, Create Community, Public, Private) as the app
// shows them. The Android answer is split around its waitlist link.
const faq = {
  progressLabel: 'FAQ',
  label: 'FAQ',
  headline: { before: 'Questions before ', accent: 'kickoff.' },
  questions: [
    {
      question: 'How do I start my community?',
      answer:
        'Tap +, choose Create Community, give it a name and pick Public or Private. Then send the invite link to your players. Anyone can join a Public community in one tap; Private communities need your approval.',
    },
    {
      question: 'We already use WhatsApp. Why switch?',
      answer:
        "You don't have to leave it. Create the match here, then share the lineup in your WhatsApp group. The chat keeps the banter; SPORTTIMES keeps the lineup.",
    },
    {
      question: 'Is it free for me and my players?',
      answer:
        'Yes. The app is free, and your players join your community from the link you share, with no complicated sign-up.',
    },
    {
      question: 'What about Android?',
      answer: {
        before: 'SPORTTIMES is on iPhone today, and Android is on its way.',
        link: 'Join the waitlist',
        after: "and we'll email you when it's out.",
      },
    },
    {
      question: 'Which sports?',
      answer: 'Football today. More sports will follow when communities ask for them.',
    },
    {
      question: 'Who is behind SPORTTIMES?',
      answer:
        'The organiser of the sports club at 42. Most of what the app does came from what went wrong in that club.',
    },
  ],
} as const;

export default faq;
