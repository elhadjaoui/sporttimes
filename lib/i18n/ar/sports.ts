import type { Dictionary } from '@/lib/i18n';

const sports: Dictionary['sports'] = {
  progressLabel: 'الرياضات',
  eyebrow: 'محرّك واحد',
  // Both headlines share a fixed-height box: keep them short.
  headlines: ['صُنع لكرة القدم.', 'وجاهز لكل رياضة جماعية.'],
  headlineCombined: 'صُنع لكرة القدم. وجاهز لكل رياضة جماعية.',
  sub: 'من كرة القدم الخماسية في ملعب القرب إلى دوري 11 ضد 11. محرّك واحد يتأقلم مع كل رياضة جماعية.',
  engineLabel: 'المحرّك',
  engineSpec: ['بناء التشكيلة', 'الجدولة', 'تأكيد الحضور', 'مزامنة لحظية'],
  status: { live: 'متاح', soon: 'قريبًا' },
  logoAlt: 'SPORTTIMES',
  // Formats keep the compact Latin notation of the other languages: the
  // node labels can't wrap.
  items: {
    football: { name: 'كرة القدم', formats: '5v5 · 7v7 · 9v9 · 11v11' },
    basketball: { name: 'كرة السلة', formats: '3v3 · 5v5' },
    volleyball: { name: 'الكرة الطائرة', formats: '4v4 · 6v6' },
    handball: { name: 'كرة اليد', formats: '7v7' },
    padel: { name: 'البادل', formats: '2v2' },
    futsal: { name: 'الفوتسال', formats: '5v5' },
    rugby: { name: 'الرغبي', formats: '7v7 · 15v15' },
  },
};

export default sports;
