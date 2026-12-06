import type { Dictionary } from '@/lib/i18n';

const howItWorks: Dictionary['howItWorks'] = {
  progressLabel: 'Comment ça marche',
  stepLabel: 'étape 0{n} — 03',
  steps: [
    {
      head: 'Crée ta communauté.',
      sub: 'La bande de la fac, l’équipe du boulot, ta section au club ou tes potes du quartier. Un seul lien pour inviter tout le monde.',
      alt: 'Une page communauté SPORTTIMES montrant des équipes proches, avec des badges public et privé.',
    },
    {
      head: 'Publie le match.',
      sub: 'Regarde la compo se remplir — qui joue, et à quel poste, en direct.',
      alt: 'Une compo en direct dans l’app SPORTTIMES, qui se remplit en 4-3-3.',
    },
    {
      head: 'Partage la compo.',
      sub: 'Envoie-la dans le groupe WhatsApp : tout le monde sait qui vient.',
      alt: 'Un profil joueur dans l’app SPORTTIMES, avec la place confirmée et les infos du match.',
    },
  ],
  srHeading: '{num}. {head} {sub}',
  chips: [
    { eyebrow: 'Demande', title: 'Acceptée' },
    // DG = défenseur gauche (LB in English).
    { eyebrow: 'Place prise', title: 'Karim · DG' },
    { eyebrow: 'Tu joues', title: 'Confirmé' },
  ],
  ticked: '{title} ✓',
  counter: { eyebrow: 'compo', of: '/11' },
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
