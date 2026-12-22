import type { Dictionary } from '@/lib/i18n';

const footer: Dictionary['footer'] = {
  progressLabel: 'أسفل الصفحة',
  tagline: 'شاهد التشكيلة · انضمّ إلى الماتش',
  social: {
    Instagram: 'Instagram',
    TikTok: 'TikTok',
    LinkedIn: 'LinkedIn',
    YouTube: 'YouTube',
  },
  copyright: '© {year} SPORTTIMES',
  // Privacy and terms exist in English only.
  links: {
    blog: 'المدونة',
    builder: 'صانع التشكيلة',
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
