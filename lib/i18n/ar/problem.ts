import type { Dictionary } from '@/lib/i18n';

// The community and the venue are written in Arabic letters, the same in
// both receipts (English: The Campus). ملعب القرب marks a neighbourhood
// pitch: ملعب ابن بطوطة alone is Tangier's stadium. Only this page names a
// venue. Row labels must stay unique within a receipt: they are React keys.
const problem: Dictionary['problem'] = {
  progressLabel: 'المشكلة',
  eyebrow: 'المشكلة',
  headline: {
    before: 'المباريات تموت في ',
    accent: 'الواتساب',
    after: '، لا في الملعب.',
  },
  sub: 'أسبوع عادي في مجموعة الواتساب.',
  chat: {
    label: 'فاتورة مجموعة الواتساب',
    header: [
      'الجامعة ⚽ · مجموعة الواتساب',
      'ماتش الأحد · 5 ضد 5 · ملعب القرب ابن بطوطة',
      '23 عضوًا · منظّم واحد',
    ],
    rows: [
      { label: 'رسائل لجمع 10 لاعبين', value: '47' },
      { label: 'انسحابات بعد 22:00', value: '2' },
      { label: 'خلافات حول تقسيم الفرق', value: '1' },
      { label: 'مباريات أُلغيت هذا الموسم', value: '4' },
    ],
    total: { label: 'المجموع', value: 'أسبوعك كله' },
    footnote: 'كل أسبوع، القصة نفسها',
  },
  app: {
    label: 'فاتورة SPORTTIMES',
    header: ['الجامعة · مجتمع على SPORTTIMES', '23 عضوًا · انضمّوا برابط واحد'],
    rows: [
      { label: 'مباراة منشورة للأعضاء', value: 'نقرة واحدة' },
      { label: 'التشكيلة في مجموعة الواتساب', value: '10/10' },
      { label: 'انسحاب', value: 'مكانه يُفتح لغيره' },
      { label: 'الفرق', value: 'تُقسَّم في الملعب' },
    ],
    total: { label: 'المجموع', value: '30 ثانية' },
  },
};

export default problem;
