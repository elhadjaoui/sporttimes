import type { Dictionary } from '@/lib/i18n';

const builderTeaser: Dictionary['builderTeaser'] = {
  progressLabel: 'صانع التشكيلة',
  label: 'صانع التشكيلة · بلا تطبيق',
  headline: { before: 'تشكيلتك، ', accent: 'جاهزة كملصق.' },
  body: 'اختر نوع المباراة، أضف الأسماء، وأرسل الملصق إلى مجموعة الواتساب. مجانًا، بلا حساب.',
  button: 'اصنع تشكيلتك ←',
  tag: 'صُنعت في 20 ثانية',
  poster: {
    title: { before: 'التشكيلة ', accent: 'الأساسية' },
    teams: { a: 'نادي الخميس', b: 'الركب المتعبة', vs: 'ضد' },
    footer: 'الخميس · 19:00 · الملعب 2',
  },
};

export default builderTeaser;
