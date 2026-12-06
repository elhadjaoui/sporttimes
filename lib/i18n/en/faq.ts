// The FAQ (components/sections/FAQ.tsx). Answers quote the app's own
// labels (Join Match, Team vs Team, +, Create Community, Public, Private).
// Keep those as the app shows them.
const faq = {
  progressLabel: 'FAQ',
  eyebrow: 'FAQ',
  headline: 'Questions before kickoff.',
  // In display order.
  questions: [
    {
      question: 'How do I set up my community?',
      answer:
        'Tap +, choose Create Community, give it a name and pick Public or Private. Then send the invite link to your players. Anyone can join a Public community in one tap. Private communities need your approval.',
    },
    {
      question: 'We already use WhatsApp. Why switch?',
      answer:
        "You don't have to leave it. Create the match here, then share the lineup in your WhatsApp group. The chat keeps the banter; SPORTTIMES keeps the lineup.",
    },
    {
      question: 'Do my players need to pay or sign up for anything complicated?',
      answer:
        "No. The app is free, and players join your community from the link you share. One catch: it's iOS only for now.",
    },
    {
      question: 'Is it free?',
      answer: 'The core app is free.',
    },
    {
      question: 'How do I join a match?',
      answer:
        "Join the community, open the match and see the lineup. Tap Join Match. Once the host accepts, you're in.",
    },
    {
      question: 'How do captains approve players?',
      answer:
        "The match host gets your request and accepts or declines it. In Team vs Team matches, a team's captain challenges for the whole team, and the host accepts or declines the challenge.",
    },
    {
      question: 'Is it on Android?',
      // The link goes to the waitlist. A space sits on each side of it.
      answer: {
        before:
          'Not yet. SPORTTIMES is iOS only for now, and Google Play is coming soon.',
        link: 'Join the waitlist',
        after: "and we'll email you about the launch.",
      },
    },
    {
      question: 'Which sports can I play?',
      answer:
        'Football is live today. Basketball, volleyball, handball, padel, futsal and rugby are coming soon.',
    },
  ],
} as const;

export default faq;
