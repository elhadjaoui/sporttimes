import type { Dictionary } from '@/lib/i18n';

const hero: Dictionary['hero'] = {
  progressLabel: 'مرحبًا',
  // The lines can't wrap: two short words each. "Stop chasing" has no
  // Arabic equivalent, so the first line names what gets chased: the
  // messages.
  headline: ['كفى رسائل.', 'يلّا نلعب.'],
  subheadline: 'مباراتك الأسبوعية، منظّمة برابط واحد.',
  phoneLabel: 'تطبيق SPORTTIMES: مباراة منشورة، وتشكيلتها، ثم التشكيلة جاهزة للمشاركة',
};

export default hero;
