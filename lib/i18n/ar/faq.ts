// The app itself is in English, so its labels (Join Match, Team vs Team,
// +, Create Community, Public, Private) are quoted as the app shows them.
import type { Dictionary } from '@/lib/i18n';

const faq: Dictionary['faq'] = {
  progressLabel: 'الأسئلة الشائعة',
  eyebrow: 'أسئلة شائعة',
  headline: 'أسئلة قبل ضربة البداية.',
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
      question: 'هل على لاعبيّ أن يدفعوا أو يمرّوا بتسجيل معقّد؟',
      answer:
        'لا. التطبيق مجاني، ولاعبوك ينضمّون إلى مجتمعك من الرابط الذي ترسله. شيء واحد فقط: لا يتوفر حاليًا إلا على iOS.',
    },
    {
      question: 'هل هو مجاني؟',
      answer: 'التطبيق الأساسي مجاني.',
    },
    {
      question: 'كيف أنضمّ إلى مباراة؟',
      answer:
        'انضمّ إلى المجتمع، ثم افتح المباراة وشاهد التشكيلة. اضغط على «Join Match». وما إن يقبلك المنظّم حتى تصير في الماتش.',
    },
    {
      question: 'كيف يقبل قادة الفرق اللاعبين؟',
      answer:
        'منظّم المباراة يتلقّى طلبك، فيقبله أو يرفضه. وفي مباريات «Team vs Team»، يتحدّى قائد الفريق باسم فريقه كله، والمنظّم يقبل التحدّي أو يرفضه.',
    },
    {
      question: 'هل هو متوفر على Android؟',
      // A space sits on each side of the link.
      answer: {
        before:
          'ليس بعد. SPORTTIMES متوفر على iOS فقط حاليًا، أما Google Play فقريبًا.',
        link: 'انضمّ إلى قائمة الانتظار',
        after: 'وسنراسلك عند الإطلاق.',
      },
    },
    {
      question: 'ما الرياضات المتاحة؟',
      answer:
        'كرة القدم متاحة اليوم. كرة السلة والكرة الطائرة وكرة اليد والبادل والفوتسال والرغبي قادمة قريبًا.',
    },
  ],
};

export default faq;
