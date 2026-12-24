import { APP_NAME_DISPLAY } from '@/lib/constants';
import type { Dictionary } from '@/lib/i18n';

const chrome: Dictionary['chrome'] = {
  homeLabel: `${APP_NAME_DISPLAY} — الرئيسية`,
  // The links in the desktop nav bar.
  links: {
    how: 'كيف يعمل',
    builder: 'صانع التشكيلة',
    story: 'قصتنا',
    blog: 'المدونة',
    getApp: 'حمّل التطبيق',
  },
  navLabels: { main: 'الروابط الرئيسية', chapters: 'الفصول' },
  language: 'اللغة',
  qr: { title: 'امسح الرمز للتحميل', body: 'وجّه كاميرا iPhone نحو هذا الرمز' },
  menu: 'القائمة',
  close: 'إغلاق',
  defaultTagline: 'اختر فصلًا وانتقل إليه.',
  nowShowing: 'يُعرض الآن',
  madeIn: 'صُمّم للمنظّمين',
  launchStatus: 'على App Store · Android في الطريق',
  pressEsc: { before: 'اضغط ', key: 'Esc', after: ' للإغلاق' },
  blog: { name: 'المدونة', tagline: 'أدلّة للاعبين والمنظّمين.' },
  chapters: {
    problem: {
      name: 'المشكلة',
      tagline: 'من مجموعة الواتساب إلى مجتمع.',
    },
    'how-it-works': {
      name: 'كيف يعمل',
      tagline: 'أربع خطوات. رابط واحد.',
    },
    builder: {
      name: 'صانع التشكيلة',
      tagline: 'تشكيلتك، جاهزة كملصق.',
    },
    story: {
      name: 'قصتنا',
      tagline: 'لماذا بنينا SPORTTIMES.',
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
