import { APP_NAME_DISPLAY } from '@/lib/constants';
import type { Dictionary } from '@/lib/i18n';

const chrome: Dictionary['chrome'] = {
  homeLabel: `${APP_NAME_DISPLAY} — accueil`,
  // The links in the desktop nav bar.
  links: { how: 'Le principe', builder: 'Créateur de compo', getApp: 'Télécharger l’app' },
  menu: 'Menu',
  close: 'Fermer',
  navigation: 'Navigation · {count} chapitres',
  defaultTagline: 'Choisis un chapitre.',
  nowShowing: 'À l’affiche',
  madeIn: 'Pour qui organise',
  launchStatus: 'Sur l’App Store · Android arrive',
  chapterRange: 'Chapitres · 01 — {count}',
  pressEsc: { before: 'Appuie sur ', key: 'Échap', after: ' pour fermer' },
  blog: { name: 'BLOG', tagline: 'Des guides pour joueurs et organisateurs.' },
  chapters: {
    problem: {
      name: 'LE PROBLÈME',
      tagline: 'Ce qu’un match coûte vraiment.',
    },
    'how-it-works': {
      name: 'LE PRINCIPE',
      tagline: 'Crée. Publie. Partage.',
    },
    builder: {
      name: 'CRÉATEUR DE COMPO',
      tagline: 'Essaie sans l’app.',
    },
    faq: {
      name: 'FAQ',
      tagline: 'Questions avant le coup d’envoi.',
    },
    download: {
      name: 'L’APP',
      tagline: 'Ramène ta communauté.',
    },
  },
};

export default chrome;
