import type { Dictionary } from '@/lib/i18n';

const builderTeaser: Dictionary['builderTeaser'] = {
  progressLabel: 'صانع التشكيلة',
  label: 'صانع التشكيلة · بلا تطبيق',
  headline: 'الصق الأسماء. انشر التشكيلة.',
  body: 'انسخ القائمة من مجموعة الواتساب والصقها. نختار الصيغة، ونقسّم الفريقين بإنصاف، ونصنع لك تصميمًا ليوم المباراة يستحق النشر.',
  steps: ['الصق', 'امزج', 'شارك'],
  button: 'اصنع تشكيلتك ←',
  graphic: {
    teams: { a: 'نادي الخميس', b: 'الركب المتعبة' },
    when: { day: 'الخميس', time: '19:00' },
    where: 'الملعب الشرقي',
    formatLabel: '5 ضد 5',
    matchday: 'يوم المباراة',
    organisedOn: 'نُظّمت على SPORTTIMES',
  },
};

export default builderTeaser;
