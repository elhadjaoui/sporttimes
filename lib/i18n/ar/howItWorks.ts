import type { Dictionary } from '@/lib/i18n';

// The app itself is in English, so the screen names and buttons the alt
// texts mention (Community, Match published, Share) are quoted as shown.
const howItWorks: Dictionary['howItWorks'] = {
  progressLabel: 'كيف يعمل',
  stepLabel: 'الخطوة 0{n} — 03',
  steps: [
    {
      head: 'أنشئ مجتمعك.',
      sub: 'رفاق الجامعة، زملاء العمل، فرعك في النادي أو أولاد الحي. رابط واحد يكفي لدعوة الجميع.',
      alt: 'تبويب «Community» في SPORTTIMES، مع مجتمعات شائعة وقريبة، عامة وخاصة.',
    },
    {
      head: 'انشر المباراة.',
      sub: 'تابع التشكيلة وهي تكتمل: من يلعب، وفي أي مركز، لحظة بلحظة.',
      alt: 'شاشة «Match published» في SPORTTIMES، مع زرّين لدعوة الأعضاء أو عرض المباراة.',
    },
    {
      head: 'شارك التشكيلة.',
      sub: 'أرسلها في مجموعة الواتساب، فيعرف الجميع من سيلعب.',
      alt: 'شاشة مشاركة تشكيلة المباراة في SPORTTIMES: المنظّم والملعب والتوقيت والصيغة، وزرّ «Share».',
    },
  ],
  lineupAlt:
    'مباراة في تطبيق SPORTTIMES: الملعب والتوقيت والمجتمع، وتشكيلة 5 ضد 5 فيها لاعبان مسجّلان وثمانية أماكن شاغرة.',
  srHeading: '{num}. {head} {sub}',
  chips: [
    { eyebrow: 'طلب انضمام', title: 'مقبول' },
    // ظهير أيسر = left back (LB in English).
    { eyebrow: 'مكان محجوز', title: 'كريم · ظهير أيسر' },
    { eyebrow: 'التشكيلة أُرسلت', title: 'مجموعة الواتساب' },
  ],
  ticked: '{title} ✓',
  // Keep of as /10 with Western digits: the layout relies on it.
  counter: { eyebrow: 'التشكيلة', of: '/10' },
  mobile: {
    eyebrow: 'كيف يعمل',
    heading: 'من فوضى الواتساب إلى تشكيلة مؤكّدة.',
  },
  reducedMotion: {
    heading: 'الكل يعرف من سيلعب.',
    body: 'أنشئ مجتمعك، انشر المباراة، وشارك التشكيلة في مجموعة الواتساب. لا حاجة بعد اليوم لعدّ رسائل «حاضر» في المجموعة.',
  },
};

export default howItWorks;
