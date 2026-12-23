import type { Dictionary } from '@/lib/i18n';

const builder: Dictionary['builder'] = {
  title: 'Créateur de compo : fais ta compo de foot et partage-la',
  description:
    'Fais ta compo de foot à 5, 6, 7 ou 11 dans ton navigateur et partage-la dans le groupe. Gratuit, sans app ni compte.',
  label: 'Créateur de compo',
  headline: { before: 'Fais ta ', accent: 'compo.' },
  intro: 'Choisis le format, touche une place, tape un prénom. Puis partage-la dans le groupe.',
  sharedHeadline: { before: 'Voilà la ', accent: 'compo.' },
  sharedIntro: 'Quelqu’un a fait cette compo avec SPORTTIMES. Fais la tienne, ou gère tous tes matchs dans l’app.',
  format: 'Format',
  formatOption: 'À {n}',
  posterTitle: { before: 'Compo ', accent: 'de départ' },
  vs: 'vs',
  graphic: {
    matchday: 'Jour de match',
    organisedOn: 'Organisé sur SPORTTIMES',
    formatLabel: '{n} contre {n}',
    substitutes: 'Remplaçants',
  },
  teamA: 'Équipe A',
  teamB: 'Équipe B',
  teamName: 'Nom de l’équipe',
  place: 'Où',
  placePlaceholder: 'Terrain, city-stade, gymnase…',
  time: 'Quand',
  timePlaceholder: 'Jeudi 20 h',
  playerName: 'Prénom du joueur',
  openSpot: 'Place libre',
  editSpot: 'Changer {name}',
  filled: '{count}/{total} joueurs',
  share: 'Partager',
  copied: 'Lien copié',
  copyLink: 'Copie ce lien',
  download: 'Télécharger l’image',
  downloadFailed: 'L’image n’a pas pu être créée. Tu réessaies ?',
  clear: 'Recommencer',
  makeOwn: 'Fais ta compo',
  runInApp: 'Gère-le chaque semaine dans l’app',
  shareText: 'La compo 👇',
};

export default builder;
