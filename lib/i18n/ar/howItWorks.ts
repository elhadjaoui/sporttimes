import type { Dictionary } from '@/lib/i18n';

const howItWorks: Dictionary['howItWorks'] = {
  progressLabel: 'كيف يعمل',
  label: 'كيف يعمل',
  headline: { before: 'أربع خطوات. ', accent: 'رابط واحد.' },
  stepsLabel: 'كيف يعمل، في أربع خطوات',
  pause: 'إيقاف الخطوات مؤقتًا',
  steps: [
    {
      verb: 'أنشئ',
      tail: 'مجتمعك',
      screen:
        'تطبيق SPORTTIMES بعد إنشاء مجتمع مباشرةً، مع زر Invite Members. وبجانبه رابط الدعوة إلى المجتمع و23 عضوًا ينضمّون إليه.',
    },
    {
      verb: 'أنشئ',
      tail: 'مباراة',
      screen:
        'مباراة في تطبيق SPORTTIMES: المكان والوقت والمجتمع ونوع المباراة، والتشكيلة على الملعب. وبجانبها: الملعب الشرقي، الخميس على الساعة 19:00، 5 ضد 5.',
    },
    {
      verb: 'انشر',
      tail: 'المباراة',
      screen:
        'المباراة في تطبيق SPORTTIMES وتشكيلتها مكتملة، 10 من 10. وبجانبها لاعبون يؤكدون حضورهم واحدًا تلو الآخر: أمين وسلمى ونبيل.',
    },
    {
      verb: 'شارك',
      tail: 'التشكيلة',
      screen:
        'شاشة مشاركة التشكيلة، مع زر Share. وبجانبها التشكيلة منشورة في مجموعة واتساب، مع تفاعلات.',
    },
  ],
  popups: {
    link: 'sporttimes.app/c/the-campus',
    avatars: ['ي', 'س', 'ن'],
    joined: { count: '+23', label: 'انضموا' },
    place: '📍 الملعب الشرقي',
    time: 'الخميس · 19:00',
    format: '5 ضد 5',
    confirmed: ['أمين معنا', 'سلمى معنا', 'نبيل معنا'],
    sticker: { number: '10/10', caption: 'التشكيلة كاملة. بلا رسائل.' },
    chat: { day: 'الخميس', time: '19:00', message: 'تشكيلة الخميس ⚽' },
  },
};

export default howItWorks;
