import type { Dictionary } from '@/lib/i18n';

const builder: Dictionary['builder'] = {
  title: 'صانع التشكيلة: اصنع تشكيلة فريقك وشاركها',
  description:
    'اصنع تشكيلة كرة قدم لـ5 أو 6 أو 7 أو 11 لاعبًا من متصفحك وشاركها في مجموعة الواتساب. مجانًا، بلا تطبيق ولا حساب.',
  label: 'صانع التشكيلة',
  headline: { before: 'اصنع ', accent: 'تشكيلتك.' },
  intro: 'اختر نوع المباراة، اضغط على مكان، واكتب اسمًا. ثم شاركها في مجموعة الواتساب.',
  sharedHeadline: { before: 'هذه هي ', accent: 'التشكيلة.' },
  sharedIntro: 'صنع أحدهم هذه التشكيلة بـSPORTTIMES. اصنع تشكيلتك، أو نظّم كل مبارياتك في التطبيق.',
  format: 'نوع المباراة',
  formatOption: '{n} ضد {n}',
  posterTitle: { before: 'التشكيلة ', accent: 'الأساسية' },
  vs: 'ضد',
  graphic: {
    matchday: 'يوم المباراة',
    organisedOn: 'نظمت على SPORTTIMES',
    formatLabel: '{n} ضد {n}',
    substitutes: 'احتياط',
  },
  teamA: 'الفريق أ',
  teamB: 'الفريق ب',
  teamName: 'اسم الفريق',
  place: 'المكان',
  placePlaceholder: 'ملعب القرب، قاعة، حديقة…',
  time: 'الموعد',
  timePlaceholder: 'الخميس 20:00',
  playerName: 'اسم اللاعب',
  openSpot: 'مكان شاغر',
  editSpot: 'غيّر {name}',
  filled: '{count}/{total} لاعبين',
  share: 'شارك',
  copied: 'تم نسخ الرابط',
  copyLink: 'انسخ هذا الرابط',
  download: 'حمّل الصورة',
  downloadFailed: 'تعذّر إنشاء الصورة. هل تعيد المحاولة؟',
  clear: 'ابدأ من جديد',
  makeOwn: 'اصنع تشكيلتك',
  runInApp: 'نظّمها كل أسبوع في التطبيق',
  shareText: 'هذه التشكيلة 👇',
};

export default builder;
