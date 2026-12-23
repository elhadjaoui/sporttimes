import { APP_NAME_DISPLAY } from '@/lib/constants';
import type { Dictionary } from '@/lib/i18n';

const chrome: Dictionary['chrome'] = {
  homeLabel: `${APP_NAME_DISPLAY} — الرئيسية`,
  // The links in the desktop nav bar.
  links: { how: 'كيف يعمل', builder: 'صانع التشكيلة', getApp: 'حمّل التطبيق' },
  menu: 'القائمة',
  close: 'إغلاق',
  // {count} is 5 or 6, so the plural فصول is right.
  navigation: 'التنقّل · {count} فصول',
  defaultTagline: 'اختر فصلًا وانتقل إليه.',
  nowShowing: 'يُعرض الآن',
  madeIn: 'صُمّم للمنظّمين',
  launchStatus: 'على App Store · Android في الطريق',
  chapterRange: 'الفصول · 01 — {count}',
  pressEsc: { before: 'اضغط ', key: 'Esc', after: ' للإغلاق' },
  blog: { name: 'المدونة', tagline: 'أدلّة للاعبين والمنظّمين.' },
  chapters: {
    problem: {
      name: 'المشكلة',
      tagline: 'من مجموعة الواتساب إلى مجتمع.',
    },
    'how-it-works': {
      name: 'كيف يعمل',
      tagline: 'ثلاث خطوات. رابط واحد.',
    },
    builder: {
      name: 'صانع التشكيلة',
      tagline: 'تشكيلتك، جاهزة كملصق.',
    },
    faq: {
      name: 'أسئلة شائعة',
      tagline: 'أسئلة قبل ضربة البداية.',
    },
    download: {
      name: 'حمّل التطبيق',
      tagline: 'اجمع مجتمعك.',
    },
  },
};

export default chrome;
