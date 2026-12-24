import type { Dictionary } from '@/lib/i18n';

const howItWorks: Dictionary['howItWorks'] = {
  progressLabel: 'Le principe',
  label: 'Le principe',
  headline: { before: 'Quatre étapes. ', accent: 'Un lien.' },
  stepsLabel: 'Le principe, en quatre étapes',
  pause: 'Mettre les étapes en pause',
  steps: [
    {
      verb: 'Crée',
      tail: 'ta communauté',
      screen:
        'L’app SPORTTIMES juste après la création d’une communauté, avec le bouton Invite Members. À côté : le lien d’invitation de la communauté et 23 membres qui la rejoignent.',
    },
    {
      verb: 'Crée',
      tail: 'un match',
      screen:
        'Un match dans l’app SPORTTIMES : lieu, heure, communauté, format et la compo sur le terrain. À côté : Terrain Est, jeudi à 19 h, 5 contre 5.',
    },
    {
      verb: 'Publie',
      tail: 'le match',
      screen:
        'Le match dans l’app SPORTTIMES, compo complète, 10 sur 10. À côté, les joueurs qui confirment un par un : Amin, Salma, Nabil.',
    },
    {
      verb: 'Partage',
      tail: 'la compo',
      screen:
        'L’écran de partage de la compo, avec le bouton Share. À côté : la compo postée dans un groupe WhatsApp, avec des réactions.',
    },
  ],
  popups: {
    link: 'sporttimes.app/c/the-campus',
    avatars: ['YA', 'SA', 'NA'],
    joined: { count: '+23', label: 'membres' },
    place: '📍 Terrain Est',
    time: 'Jeudi · 19 h',
    format: '5 contre 5',
    confirmed: ['Amin est partant', 'Salma est partante', 'Nabil est partant'],
    sticker: { number: '10/10', caption: 'Compo complète. Personne à relancer.' },
    chat: { day: 'Jeu', time: '19:00', message: 'La compo de jeudi ⚽' },
  },
};

export default howItWorks;
