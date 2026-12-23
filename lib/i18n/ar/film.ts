import type { Dictionary } from '@/lib/i18n';

const film: Dictionary['film'] = {
  progressLabel: 'الفيلم',
  label: 'فيلم الإطلاق · 1:33',
  // 30 seconds is how long organising a match takes, not the film's
  // length.
  headline: {
    before: '30 ثانية ويبدأ ',
    accent: 'الماتش.',
  },
  youtube: 'شاهده على YouTube ↖',
  videoLabel: 'فيلم إطلاق SPORTTIMES',
  play: 'شغّل فيلم إطلاق SPORTTIMES',
  watch: 'شاهد الفيلم',
};

export default film;
