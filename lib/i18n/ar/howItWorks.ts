import type { Dictionary } from '@/lib/i18n';

const howItWorks: Dictionary['howItWorks'] = {
  progressLabel: 'كيف يعمل',
  label: 'كيف يعمل',
  headline: { before: 'ثلاث خطوات. ', accent: 'رابط واحد.' },
  note: 'لا مزيد من عدّ الإعجابات. التطبيق يحفظ التشكيلة، والمجموعة تحتفظ بالمزاح.',
  stepsLabel: 'كيف يعمل، في ثلاث خطوات',
  steps: [
    {
      title: 'أنشئ مجتمعك.',
      body: 'ادعُ الجميع برابط واحد.',
      phone: 'تطبيق SPORTTIMES بعد إنشاء مجتمع مباشرةً، مع زر Invite Members',
    },
    {
      title: 'انشر المباراة.',
      body: 'التشكيلة تكتمل وحدها.',
      phone: 'مباراة في تطبيق SPORTTIMES: المكان والوقت والمجتمع ونوع المباراة والتشكيلة على الملعب',
    },
    {
      title: 'شاركها في مجموعة الواتساب.',
      body: 'الكل يعرف من سيحضر.',
      phone: 'شاشة مشاركة تشكيلة المباراة، مع زر Share',
    },
  ],
};

export default howItWorks;
