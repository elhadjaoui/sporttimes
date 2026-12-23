import type { Dictionary } from '@/lib/i18n';

const howItWorks: Dictionary['howItWorks'] = {
  progressLabel: 'Le principe',
  label: 'Le principe',
  headline: { before: 'Trois étapes. ', accent: 'Un lien.' },
  note: 'Fini de compter les pouces levés. L’app garde la compo, le groupe garde les vannes.',
  stepsLabel: 'Le principe, en trois étapes',
  steps: [
    {
      title: 'Crée ta communauté.',
      body: 'Invite tout le monde avec un lien.',
      phone: 'L’app SPORTTIMES juste après la création d’une communauté, avec le bouton Invite Members',
    },
    {
      title: 'Publie le match.',
      body: 'La compo se remplit toute seule.',
      phone: 'Un match dans l’app SPORTTIMES : lieu, heure, communauté, format et la compo sur le terrain',
    },
    {
      title: 'Partage-la dans le groupe.',
      body: 'Tout le monde sait qui vient.',
      phone: 'L’écran de partage de la compo, avec le bouton Share',
    },
  ],
};

export default howItWorks;
