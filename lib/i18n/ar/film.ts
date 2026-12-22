import type { Dictionary } from '@/lib/i18n';

const film: Dictionary['film'] = {
  progressLabel: 'الفيلم',
  eyebrow: 'فيلم الإطلاق',
  // 30 seconds is how long organising a match takes, not the film's
  // length. first and accent can't wrap.
  headline: {
    first: '30',
    middle: ' ثانية ويبدأ',
    accent: 'الماتش.',
  },
  sub: 'أنشئ المباراة، شارك التشكيلة، واعرف من سيحضر. التطبيق كاملًا، من الألف إلى الياء.',
  youtube: 'شاهده على YouTube ↖',
  videoLabel: 'فيلم إطلاق SPORTTIMES',
  play: 'شغّل فيلم إطلاق SPORTTIMES',
  watch: 'شاهد الفيلم',
  meta: '{runtime} · شغّل الصوت',
};

export default film;
