// The app's labels (+, Create Community, Public, Private) are quoted as
// the app shows them.
import type { Dictionary } from '@/lib/i18n';

const faq: Dictionary['faq'] = {
  progressLabel: 'FAQ',
  label: 'FAQ',
  headline: { before: 'Questions avant le ', accent: 'coup d’envoi.' },
  questions: [
    {
      question: 'Comment je crée ma communauté ?',
      answer:
        'Appuie sur +, choisis « Create Community », donne-lui un nom et choisis « Public » ou « Private ». Ensuite, envoie le lien d’invitation à tes joueurs. Tout le monde peut rejoindre une communauté publique en un clic. Les communautés privées ont besoin de ton accord.',
    },
    {
      question: 'On a déjà un groupe WhatsApp. Pourquoi changer ?',
      answer:
        'Tu n’as pas à le quitter. Crée le match ici, puis partage la compo dans le groupe. WhatsApp garde les vannes, SPORTTIMES garde la compo.',
    },
    {
      question: 'C’est gratuit, pour moi et mes joueurs ?',
      answer:
        'Oui. L’app est gratuite, et tes joueurs rejoignent ta communauté avec le lien que tu partages, sans inscription compliquée.',
    },
    {
      question: 'Et sur Android ?',
      answer: {
        before: 'SPORTTIMES est sur iPhone aujourd’hui, et Android arrive.',
        link: 'Rejoins la liste d’attente',
        after: 'et on t’envoie un e-mail dès que c’est prêt.',
      },
    },
    {
      question: 'Quels sports ?',
      answer:
        'Le foot aujourd’hui. D’autres sports suivront quand les communautés les demanderont.',
    },
    {
      question: 'Qui est derrière SPORTTIMES ?',
      answer:
        'L’organisateur du club de sport de 42. Presque tout ce que fait l’app vient de ce qui a coincé dans ce club.',
    },
  ],
};

export default faq;
