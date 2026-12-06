import type { Dictionary } from '@/lib/i18n';

const howItWorks: Dictionary['howItWorks'] = {
  progressLabel: 'Comment ça marche',
  stepLabel: 'étape 0{n} — 03',
  steps: [
    {
      head: 'Crée ta communauté.',
      sub: 'La bande de la fac, l’équipe du boulot, ta section au club ou tes potes du quartier. Un seul lien pour inviter tout le monde.',
      alt: 'L’onglet Communauté de SPORTTIMES, avec les communautés populaires et proches, publiques ou privées.',
    },
    {
      head: 'Publie le match.',
      sub: 'Regarde la compo se remplir — qui joue, et à quel poste, en direct.',
      alt: 'L’écran « Match published » de SPORTTIMES, avec les boutons pour inviter les membres ou voir le match.',
    },
    {
      head: 'Partage la compo.',
      sub: 'Envoie-la dans le groupe WhatsApp : tout le monde sait qui vient.',
      alt: 'L’écran de partage d’une compo dans SPORTTIMES, avec l’organisateur, le terrain, l’horaire, le format et un bouton Partager.',
    },
  ],
  lineupAlt:
    'Un match dans l’app SPORTTIMES : terrain, horaire, communauté et une compo à 5 contre 5, avec deux joueurs inscrits et huit places libres.',
  srHeading: '{num}. {head} {sub}',
  chips: [
    { eyebrow: 'Demande', title: 'Acceptée' },
    // DG = défenseur gauche (LB in English).
    { eyebrow: 'Place prise', title: 'Karim · DG' },
    { eyebrow: 'Compo partagée', title: 'Groupe WhatsApp' },
  ],
  ticked: '{title} ✓',
  counter: { eyebrow: 'compo', of: '/10' },
  mobile: {
    eyebrow: 'comment ça marche',
    heading: 'Du groupe au onze confirmé.',
  },
  reducedMotion: {
    heading: 'Tout le monde sait qui vient.',
    body: 'Crée ta communauté, publie le match, envoie la compo sur WhatsApp. Fini de compter les « moi ! » dans le groupe.',
  },
};

export default howItWorks;
