// The footer, on the homepage and the lineup builder.
const footer = {
  progressLabel: 'Footer',
  // aria-labels of the social icons, keyed by network (SOCIALS in Footer.tsx).
  social: {
    Instagram: 'Instagram',
    TikTok: 'TikTok',
    LinkedIn: 'LinkedIn',
    YouTube: 'YouTube',
  },
  copyright: '© {year} SPORTTIMES',
  links: {
    // Shown once the blog has articles.
    blog: 'Blog',
    builder: 'Lineup builder',
    // The homepage's Our story section.
    story: 'Our story',
    privacy: 'Privacy',
    terms: 'Terms',
    // Opens the cookie banner again. Shown when Google Analytics is set up.
    cookies: 'Cookies',
  },
  email: {
    copyLabel: 'Copy {email} to clipboard',
    copied: 'Copied!',
    clickToCopy: 'Click to copy',
  },
} as const;

export default footer;
