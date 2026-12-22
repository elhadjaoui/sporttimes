import type { Dictionary } from '@/lib/i18n';

const footer: Dictionary['footer'] = {
  progressLabel: 'أسفل الصفحة',
  tagline: 'شاهد التشكيلة · انضمّ إلى الماتش',
  social: {
    Instagram: 'Instagram',
    TikTok: 'TikTok',
    YouTube: 'YouTube',
  },
  // The lines can't wrap: one short word each.
  playMore: {
    label: 'العب أكثر.',
    lines: ['العب', 'أكثر.'],
  },
  // Echoes the hero's first line.
  eyebrow: 'كفى رسائل · {year}',
  stats: {
    live: 'رياضة متاحة',
    soon: 'قريبًا',
    ahead: 'مباريات قادمة',
  },
  joinBeta: 'انضمّ إلى النسخة التجريبية ↖',
  copyright: '© {year} SPORTTIMES',
  // Both pages exist in English only.
  links: {
    blog: 'المدونة',
    privacy: 'الخصوصية',
    terms: 'الشروط',
    cookies: 'الكوكيز',
  },
  email: {
    copyLabel: 'انسخ {email}',
    copied: 'تم النسخ!',
    clickToCopy: 'انقر للنسخ',
  },
};

export default footer;
