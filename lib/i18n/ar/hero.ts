import type { Dictionary } from '@/lib/i18n';

const hero: Dictionary['hero'] = {
  progressLabel: 'مرحبًا',
  eyebrow: 'للمنظّم، ولكل من يلعب',
  // The lines can't wrap: two short words each. "Stop chasing" has no
  // Arabic equivalent, so the first line names what gets chased: the
  // messages.
  headline: ['كفى رسائل.', 'يلّا نلعب.'],
  subheadline: 'انشر المباراة. تابع التشكيلة وهي تكتمل. شاركها في مجموعة الواتساب.',
  phoneLabel: 'تشكيلة 5 ضد 5 تكتمل في تطبيق SPORTTIMES',
};

export default hero;
