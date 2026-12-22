import type { Dictionary } from '@/lib/i18n';

// ملعب القرب marks a neighbourhood pitch, as on the Problem receipts.
const screens: Dictionary['screens'] = {
  community: 'ماتش الخميس',
  members: '{count} عضوًا',
  invite: 'دعوة',
  next: 'المباراة القادمة',
  place: 'ملعب القرب ابن بطوطة',
  time: 'الخميس · 20:00',
  format: '5 ضد 5',
  labels: { place: 'المكان', time: 'الوقت', community: 'المجتمع', format: 'نوع المباراة' },
  count: '{count}/10',
  open: 'مكان شاغر',
  names: ['يوسف', 'أمين', 'حمزة', 'مهدي', 'أيوب', 'إلياس', 'أنس', 'زكرياء', 'ياسين', 'عمر'],
  chat: {
    group: 'ماتش الخميس ⚽',
    shared: 'الخميس 20:00، هذه هي التشكيلة 👇',
    replies: ['حاضر ✅', 'أنا أجيب الكرة'],
    caption: 'التشكيلة · {count}/10',
  },
};

export default screens;
