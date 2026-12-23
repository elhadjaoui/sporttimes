import type { Dictionary } from '@/lib/i18n';

// The blog index, article pages and their share images.
const blog: Dictionary['blog'] = {
  eyebrow: 'المدونة',
  index: {
    title: 'أدلّة كرة القدم للاعبين والمنظّمين — SPORTTIMES',
    description:
      'أدلّة للاعبين والمنظّمين: كيف تنظّم مباراة كرة قدم، وتملأ التشكيلة، وتقسّم الفرق بعدل، وتُبقي مجتمعك يلعب كل أسبوع.',
    heading: 'أدلّة للاعبين والمنظّمين.',
    lede: 'كيف تنظّم مباراة، وتملأ التشكيلة، وتُبقي مجتمعك يلعب كل أسبوع.',
  },
  home: {
    progressLabel: 'المدونة',
    label: 'من المدونة',
    headline: { before: 'نظّم مباريات ', accent: 'أفضل.' },
    all: 'كل الأدلّة ←',
  },
  backToHome: '→ العودة إلى الرئيسية',
  backToBlog: '→ المدونة',
  published: 'نُشر في {date}',
  updated: 'حُدّث في {date}',
  draft: 'مسودة · لم تُنشر على الموقع بعد',
  related: 'اقرأ أيضًا',
  cta: {
    eyebrow: 'جرّبه',
    heading: 'نظّم مباراتك القادمة في التطبيق.',
    body: 'SPORTTIMES متوفر على App Store. تستعمل Android؟ انضمّ إلى قائمة الانتظار وسنراسلك عند الإطلاق.',
    appStore: 'حمّل التطبيق من App Store',
    waitlist: 'قائمة انتظار Android',
  },
  breadcrumbHome: 'الرئيسية',
  shareKicker: 'sporttimes.app/ar/blog',
  shareAlt: 'دليل من SPORTTIMES',
  feedTitle: 'مدونة SPORTTIMES',
};

export default blog;
