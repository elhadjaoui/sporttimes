import { APP_NAME_DISPLAY } from '@/lib/constants';
import type { Dictionary } from '@/lib/i18n';

const chrome: Dictionary['chrome'] = {
  homeLabel: `${APP_NAME_DISPLAY} — accueil`,
  // The links in the desktop nav bar.
  links: {
    how: 'Le principe',
    builder: 'Créateur de compo',
    story: 'Notre histoire',
    blog: 'Blog',
    getApp: 'Télécharger l’app',
  },
  navLabels: { main: 'Principale', chapters: 'Chapitres' },
  language: 'Langue',
  qr: { title: 'Scanne pour télécharger', body: 'Vise ici avec l’appareil photo de ton téléphone' },
  menu: 'Menu',
  close: 'Fermer',
  defaultTagline: 'Choisis un chapitre.',
  nowShowing: 'À l’affiche',
  madeIn: 'Pour qui organise',
  launchStatus: 'Sur l’App Store et Google Play',
  pressEsc: { before: 'Appuie sur ', key: 'Échap', after: ' pour fermer' },
  blog: { name: 'BLOG', tagline: 'Des guides pour joueurs et organisateurs.' },
  chapters: {
    problem: {
      name: 'LE PROBLÈME',
      tagline: 'Du groupe WhatsApp à la communauté.',
    },
    'how-it-works': {
      name: 'LE PRINCIPE',
      tagline: 'Quatre étapes. Un lien.',
    },
    builder: {
      name: 'CRÉATEUR DE COMPO',
      tagline: 'Ta compo, façon affiche.',
    },
    story: {
      name: 'NOTRE HISTOIRE',
      tagline: 'Pourquoi on a créé SPORTTIMES.',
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
