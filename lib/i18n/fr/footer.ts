import type { Dictionary } from '@/lib/i18n';

const footer: Dictionary['footer'] = {
  progressLabel: 'Pied de page',
  social: {
    Instagram: 'Instagram',
    TikTok: 'TikTok',
    LinkedIn: 'LinkedIn',
    YouTube: 'YouTube',
  },
  copyright: '© {year} SPORTTIMES',
  // Privacy and terms exist in English only.
  links: {
    blog: 'Blog',
    builder: 'Créateur de compo',
    story: 'Notre histoire',
    privacy: 'Confidentialité',
    terms: 'Conditions',
    cookies: 'Cookies',
  },
  email: {
    copyLabel: 'Copier {email}',
    copied: 'Copié !',
    clickToCopy: 'Clique pour copier',
  },
};

export default footer;
