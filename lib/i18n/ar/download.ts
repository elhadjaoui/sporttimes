import type { Dictionary } from '@/lib/i18n';

const download: Dictionary['download'] = {
  progressLabel: 'حمّل التطبيق',
  eyebrow: 'على App Store',
  headline: { before: 'اجمع ', accent: 'مجتمعك.' },
  intro: 'أنشئ مجتمعك، انشر أول مباراة، وأرسل الرابط إلى الجميع.',
  android: 'تستعمل Android؟ اترك بريدك الإلكتروني وسنراسلك مرة واحدة يوم الإطلاق.',
  waitlist: {
    label: 'بريدك الإلكتروني',
    placeholder: 'name@email.com',
    cta: 'انضمّ إلى قائمة الانتظار',
    submitting: 'جارٍ الإرسال…',
    success: 'أنت في القائمة. سنراسلك حين يصبح Android جاهزًا.',
    invalid: 'هذا لا يبدو بريدًا إلكترونيًا.',
    error: 'حدث خطأ ما. هل تعيد المحاولة؟',
  },
  emailNote: 'لن نراسلك إلا بخصوص إطلاق Android.',
};

export default download;
