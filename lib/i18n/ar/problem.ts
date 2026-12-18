import type { Dictionary } from '@/lib/i18n';

// The community and the venue are written in Arabic letters, the same in
// both receipts (English: The Campus, Terrain Ibn Battouta). ملعب القرب
// marks a neighbourhood pitch: ملعب ابن بطوطة alone is Tangier's stadium. Row labels
// must stay unique within a receipt: they are React keys.
const problem: Dictionary['problem'] = {
  progressLabel: 'المشكلة',
  eyebrow: 'المشكلة',
  headline: {
    before: 'المباريات تموت في ',
    accent: 'الواتساب',
    after: '، لا في الملعب.',
  },
  sub: 'هذا ما تكلّفه مباراة واحدة لمجتمعك فعلًا، بندًا بندًا.',
  chat: {
    label: 'فاتورة مجموعة الواتساب',
    header: [
      'الكامبوس ⚽ · مجموعة الواتساب',
      'ماتش الأحد · 5 ضد 5 · ملعب القرب ابن بطوطة',
      '23 عضوًا · منظّم واحد',
    ],
    rows: [
      { label: 'رسائل لجمع 10 لاعبين', value: '47' },
      { label: 'مكالمات لحجز الملعب', value: '3' },
      { label: 'فلوس تطاردها', value: '120 درهم' },
      { label: 'انسحابات بعد 22:00', value: '2' },
      { label: 'خلافات حول تقسيم الفرق', value: '1' },
      { label: 'بديل وجدته عند 23:40', value: '1' },
    ],
    extra: [
      { label: 'مباريات أُلغيت هذا الموسم', value: '4' },
      { label: 'أعضاء ملّوا وابتعدوا', value: '3' },
    ],
    total: { label: 'المجموع', value: 'أسبوعك كله' },
    footnote: 'كل أسبوع، القصة نفسها',
  },
  app: {
    label: 'فاتورة SPORTTIMES',
    header: ['الكامبوس · مجتمع على SPORTTIMES', '23 عضوًا · انضمّوا برابط واحد'],
    rows: [
      { label: 'مباراة منشورة للأعضاء', value: 'نقرة واحدة' },
      { label: 'التشكيلة في مجموعة الواتساب', value: '10/10' },
      { label: 'انسحاب', value: 'مكانه يُفتح لغيره' },
      { label: 'الفرق', value: 'تُقسَّم في الملعب' },
      // Venue booking is on the roadmap; no date.
      { label: 'الملعب والفلوس', value: 'قريبًا' },
    ],
    // The launch film's "30 seconds to kick-off".
    total: { label: 'المجموع', value: '30 ثانية' },
  },
};

export default problem;
