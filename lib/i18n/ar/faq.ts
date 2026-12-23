// The app's labels (+, Create Community, Public, Private) are quoted as
// the app shows them.
import type { Dictionary } from '@/lib/i18n';

const faq: Dictionary['faq'] = {
  progressLabel: 'الأسئلة الشائعة',
  label: 'أسئلة شائعة',
  headline: { before: 'أسئلة قبل ', accent: 'ضربة البداية.' },
  questions: [
    {
      question: 'كيف أنشئ مجتمعي؟',
      answer:
        'اضغط على +، واختر «Create Community»، ثم أعطه اسمًا وحدّد «Public» أو «Private». بعدها أرسل رابط الدعوة إلى لاعبيك. يمكن لأي شخص الانضمام إلى مجتمع عام بنقرة واحدة، أما المجتمع الخاص فيحتاج إلى موافقتك.',
    },
    {
      question: 'نستعمل WhatsApp أصلًا. لماذا نغيّر؟',
      answer:
        'لا حاجة إلى تركه. أنشئ المباراة هنا، ثم شارك التشكيلة في مجموعة WhatsApp. المزاح يبقى في المجموعة، والتشكيلة في SPORTTIMES.',
    },
    {
      question: 'هل هو مجاني لي وللاعبيّ؟',
      answer:
        'نعم. التطبيق مجاني، ولاعبوك ينضمّون إلى مجتمعك من الرابط الذي ترسله، بلا تسجيل معقّد.',
    },
    {
      question: 'وماذا عن Android؟',
      answer: {
        before: 'SPORTTIMES متوفر على iPhone اليوم، وAndroid في الطريق.',
        link: 'انضمّ إلى قائمة الانتظار',
        after: 'وسنراسلك حين يصبح جاهزًا.',
      },
    },
    {
      question: 'ما الرياضات المتاحة؟',
      answer: 'كرة القدم اليوم. وستأتي رياضات أخرى حين تطلبها المجتمعات.',
    },
    {
      question: 'من وراء SPORTTIMES؟',
      answer:
        'منظّم النادي الرياضي في مدرسة 42. أغلب ما يفعله التطبيق خرج من تعثّرات هذا النادي.',
    },
  ],
};

export default faq;
