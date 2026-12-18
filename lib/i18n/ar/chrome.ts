import { APP_NAME_DISPLAY } from '@/lib/constants';
import type { Dictionary } from '@/lib/i18n';
import { LAUNCH_LABEL_AR } from '@/lib/site';

const chrome: Dictionary['chrome'] = {
  homeLabel: `${APP_NAME_DISPLAY} — الرئيسية`,
  menu: 'القائمة',
  close: 'إغلاق',
  // {count} is 5 or 6, so the plural فصول is right.
  navigation: 'التنقّل · {count} فصول',
  defaultTagline: 'اختر فصلًا وانتقل إليه.',
  nowShowing: 'يُعرض الآن',
  madeIn: 'صُمّم للمنظّمين',
  launchStatus: `الإطلاق الرسمي في ${LAUNCH_LABEL_AR} · النسخة التجريبية على iOS مفتوحة`,
  chapterRange: 'الفصول · 01 — {count}',
  pressEsc: { before: 'اضغط ', key: 'Esc', after: ' للإغلاق' },
  // The menu item after the chapters, shown once the blog has articles.
  blog: { name: 'المدونة', tagline: 'أدلّة للاعبين والمنظّمين.' },
  chapters: {
    problem: {
      name: 'المشكلة',
      tagline: 'ما تكلّفه مباراة واحدة فعلًا.',
    },
    'how-it-works': {
      name: 'كيف يعمل',
      tagline: 'أنشئ. انشر. شارك.',
    },
    sports: {
      name: 'الرياضات',
      tagline: 'محرّك واحد لكل رياضة جماعية.',
    },
    'roadmap-features': {
      name: 'القادم',
      tagline: 'قريبًا على الملعب.',
    },
    download: {
      name: 'النسخة التجريبية',
      tagline: 'اجمع مجتمعك.',
    },
  },
};

export default chrome;
