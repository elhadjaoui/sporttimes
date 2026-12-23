// The closing section of the homepage (components/sections/Download.tsx):
// the App Store, then the Android waitlist.
const download = {
  progressLabel: 'Get the app',
  eyebrow: 'On the App Store',
  headline: { before: 'Bring your ', accent: 'community.' },
  intro: 'Create your community, publish the first match and send everyone the link.',
  android: "On Android? Drop your email and we'll send one note on launch day.",
  // The email form (components/ui/WaitlistForm.tsx).
  waitlist: {
    label: 'Your email',
    placeholder: 'your@email.com',
    cta: 'Join the waitlist',
    submitting: 'Submitting…',
    success: "You're on the list. We'll email you when Android is ready.",
    invalid: "That doesn't look like an email.",
    error: 'Something went wrong. Try again?',
  },
  emailNote: "We'll only email you about the Android launch.",
} as const;

export default download;
