import type { Dictionary } from '@/lib/i18n';

const problem: Dictionary['problem'] = {
  progressLabel: 'Le problème',
  label: 'Le problème, et la solution',
  headline: {
    before: 'Du groupe WhatsApp ',
    accent: 'à la communauté.',
  },
  sub: 'Dans le groupe, chaque match repart de zéro : 47 messages, des désistements, pas de compo. Sur SPORTTIMES, tes joueurs rejoignent ta communauté une fois. Ensuite, chaque match tient en un clic, et la compo se remplit toute seule.',
  chat: {
    label: 'Ticket du groupe WhatsApp',
    title: 'Le groupe WhatsApp',
    meta: 'The Campus ⚽ · Foot du dimanche à 5',
    rows: [
      { label: 'Messages pour réunir 10 joueurs', value: '47' },
      { label: 'Désistements après 22 h', value: '2' },
      { label: 'Embrouilles sur les équipes', value: '1' },
      { label: 'Matchs annulés cette saison', value: '4' },
    ],
    total: { label: 'Total', value: 'Ta semaine' },
  },
  app: {
    label: 'Ticket SPORTTIMES',
    title: 'Ta communauté',
    meta: 'The Campus sur SPORTTIMES · 23 membres',
    rows: [
      { label: 'Joueurs inscrits', value: 'une fois, 1 lien' },
      { label: 'Match publié', value: '1 clic' },
      { label: 'Compo', value: 'se remplit seule' },
      { label: 'Désistement', value: 'place libérée' },
    ],
    total: { label: 'Total', value: '30 secondes' },
  },
};

export default problem;
