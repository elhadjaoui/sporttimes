import type { Dictionary } from '@/lib/i18n';

const problem: Dictionary['problem'] = {
  progressLabel: 'Le problème',
  eyebrow: 'le problème',
  headline: {
    before: 'Les matchs meurent dans le ',
    accent: 'groupe',
    after: ', pas sur le terrain.',
  },
  sub: 'Voilà ce qu’un match coûte vraiment à ta communauté.',
  chat: {
    label: 'Ticket du groupe WhatsApp',
    header: [
      'The Campus ⚽ · Groupe WhatsApp',
      'Foot du dimanche · 5 contre 5 · Terrain Ibn Battouta',
      '23 membres · 1 organisateur',
    ],
    rows: [
      { label: 'Messages pour réunir 10 joueurs', value: '47' },
      { label: 'Appels au terrain', value: '3' },
      { label: 'Argent à réclamer', value: '120 dh' },
      { label: 'Désistements après 22 h', value: '2' },
      { label: 'Embrouilles sur les équipes', value: '1' },
      { label: 'Remplaçant trouvé à 23 h 40', value: '1' },
    ],
    extra: [
      { label: 'Matchs annulés cette saison', value: '4' },
      { label: 'Membres qui ont décroché', value: '3' },
    ],
    total: { label: 'Total', value: 'Ta semaine entière' },
    footnote: 'Chaque semaine',
  },
  app: {
    label: 'Ticket SPORTTIMES',
    header: ['The Campus · Communauté sur SPORTTIMES', '23 membres · arrivés avec 1 lien'],
    rows: [
      { label: 'Match publié aux membres', value: '1 clic' },
      { label: 'Compo partagée dans le groupe', value: '10/10' },
      { label: 'Désistement', value: 'Place libérée' },
      { label: 'Équipes', value: 'Calées sur le terrain' },
      { label: 'Terrain et argent', value: 'Bientôt' },
    ],
    total: { label: 'Total', value: '30 secondes' },
  },
};

export default problem;
