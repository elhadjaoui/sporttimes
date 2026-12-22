import type { Dictionary } from '@/lib/i18n';

const howItWorks: Dictionary['howItWorks'] = {
  progressLabel: 'Le principe',
  eyebrow: 'Le principe',
  headline: 'Crée. Publie. Partage.',
  steps: [
    {
      title: 'Crée ta communauté.',
      body: 'Invite tout le monde avec un lien.',
      phone: 'Une communauté dans l’app : ses membres, le prochain match et un bouton Inviter',
    },
    {
      title: 'Publie le match.',
      body: 'La compo se remplit toute seule.',
      phone: 'Une compo à 5 contre 5 dans l’app, 7 places prises sur 10',
    },
    {
      title: 'Partage-la dans le groupe.',
      body: 'Tout le monde sait qui vient.',
      phone: 'La compo partagée dans un groupe WhatsApp, avec les réponses des joueurs',
    },
  ],
};

export default howItWorks;
