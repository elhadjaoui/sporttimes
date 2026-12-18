import type { Dictionary } from '@/lib/i18n';

const hero: Dictionary['hero'] = {
  progressLabel: 'مرحبًا',
  eyebrow: 'للمنظّم · ولكل من يلعب',
  // The lines can't wrap: two short words each. "Stop chasing" has no
  // Arabic equivalent, so the first line names what gets chased: the
  // messages (change the footer eyebrow with it).
  headline: ['كفى رسائل.', 'يلّا نلعب.'],
  subheadline: 'أسهل طريقة لتنظيم مباريات مجتمعك كل أسبوع.',
  lede: 'من سيلعب ومن سيغيب؟ ستعرف قبل أن يصل أحد إلى الملعب.',
  joinBeta: 'انضمّ إلى النسخة التجريبية على iOS ↖',
  seeHow: 'شاهد كيف يعمل',
  android: {
    before: 'متوفر على iOS فقط حاليًا. تستعمل Android؟',
    link: 'انضمّ إلى قائمة الانتظار',
    after: '.',
  },
  scroll: 'مرّر لتكتشف',
};

export default hero;
