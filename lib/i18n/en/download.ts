import { LAUNCH_LABEL } from '@/lib/site';

// The closing section of the homepage: the beta button, then the
// waitlist for Android users.
const download = {
  progressLabel: 'Join the beta',
  screenshotAlt: 'The SPORTTIMES home screen, with the week’s versus and open matches',
  eyebrow: 'iOS beta open',
  headline: 'Bring your community.',
  intro: 'The iOS beta is open now. Create your community and send everyone the link.',
  joinBeta: 'Join the iOS beta ↗',
  android: "On Android? Drop your email and we'll send one note on launch day.",
  // The email form (components/ui/WaitlistForm.tsx).
  waitlist: {
    label: 'Your email',
    placeholder: 'your@email.com',
    cta: 'Join the waitlist',
    submitting: 'Submitting…',
    success: "You're on the list. We'll email you when doors open.",
    invalid: "That doesn't look like an email.",
    error: 'Something went wrong. Try again?',
  },
  emailNote: "We'll only email you about the launch.",
  launch: `Public launch · ${LAUNCH_LABEL}`,
  // Greyed-out store badges. The store names stay in code.
  badges: {
    appStore: { label: `App Store — ${LAUNCH_LABEL}`, status: LAUNCH_LABEL },
    googlePlay: { label: 'Google Play — coming soon', status: 'Coming soon' },
  },
} as const;

export default download;
