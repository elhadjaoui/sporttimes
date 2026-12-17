import type { Dictionary } from '@/lib/i18n';
import { LAUNCH_LABEL_AR } from '@/lib/site';

const download: Dictionary['download'] = {
  progressLabel: 'النسخة التجريبية',
  screenshotAlt: 'شاشة SPORTTIMES الرئيسية، مع مواجهات الأسبوع والمباريات المفتوحة',
  eyebrow: 'النسخة التجريبية على iOS مفتوحة',
  headline: 'اجمع مجتمعك.',
  intro: 'النسخة التجريبية على iOS مفتوحة الآن. أنشئ مجتمعك وأرسل الرابط إلى الجميع.',
  joinBeta: 'انضمّ إلى النسخة التجريبية على iOS ↖',
  android: 'تستعمل Android؟ اترك بريدك الإلكتروني وسنراسلك مرة واحدة يوم الإطلاق.',
  waitlist: {
    label: 'بريدك الإلكتروني',
    placeholder: 'name@email.com',
    cta: 'انضمّ إلى قائمة الانتظار',
    submitting: 'جارٍ الإرسال…',
    success: 'أنت في القائمة. سنراسلك عندما نفتح الأبواب.',
    invalid: 'هذا لا يبدو بريدًا إلكترونيًا.',
    error: 'حدث خطأ ما. هل تعيد المحاولة؟',
  },
  emailNote: 'لن نراسلك إلا بخصوص الإطلاق.',
  launch: `الإطلاق الرسمي · ${LAUNCH_LABEL_AR}`,
  badges: {
    appStore: {
      label: `App Store — ${LAUNCH_LABEL_AR}`,
      status: LAUNCH_LABEL_AR,
    },
    googlePlay: { label: 'Google Play — قريبًا', status: 'قريبًا' },
  },
};

export default download;
