import type { Dictionary } from '@/lib/i18n';

// The community and the venue are written in Arabic letters, the same in
// both receipts (English: The Campus). ملعب القرب marks a neighbourhood
// pitch: ملعب ابن بطوطة alone is Tangier's stadium. Only this page names a
// venue. Row labels must stay unique within a receipt: they are React keys.
const problem: Dictionary['problem'] = {
  progressLabel: 'المشكلة',
  label: 'المشكلة، والحل',
  headline: {
    before: 'من مجموعة الواتساب ',
    accent: 'إلى مجتمع.',
  },
  sub: 'في المجموعة، كل مباراة تبدأ من الصفر: 47 رسالة، وانسحابات، وبلا تشكيلة. على SPORTTIMES ينضم لاعبوك إلى مجتمعك مرة واحدة. بعدها كل مباراة بنقرة، والتشكيلة تكتمل وحدها.',
  chat: {
    label: 'فاتورة مجموعة الواتساب',
    title: 'مجموعة الواتساب',
    meta: 'الجامعة ⚽ · ماتش الأحد · 5 ضد 5 · ملعب القرب ابن بطوطة',
    rows: [
      { label: 'رسائل لجمع 10 لاعبين', value: '47' },
      { label: 'انسحابات بعد 22:00', value: '2' },
      { label: 'خلافات حول تقسيم الفرق', value: '1' },
      { label: 'مباريات أُلغيت هذا الموسم', value: '4' },
    ],
    total: { label: 'المجموع', value: 'أسبوعك' },
  },
  app: {
    label: 'فاتورة SPORTTIMES',
    title: 'مجتمعك',
    meta: 'الجامعة على SPORTTIMES · 23 عضوًا',
    rows: [
      { label: 'انضمام اللاعبين', value: 'مرة واحدة، برابط واحد' },
      { label: 'نشر المباراة', value: 'نقرة واحدة' },
      { label: 'التشكيلة', value: 'تكتمل وحدها' },
      { label: 'انسحاب', value: 'مكانه يُفتح لغيره' },
    ],
    total: { label: 'المجموع', value: '30 ثانية' },
  },
};

export default problem;
