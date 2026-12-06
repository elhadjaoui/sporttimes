import type { Dictionary } from '@/lib/i18n';
import { LAUNCH_LABEL_FR } from '@/lib/site';

const download: Dictionary['download'] = {
  progressLabel: 'La bêta',
  screenshotAlt: 'L’écran d’accueil SPORTTIMES, avec les matchs de la semaine',
  eyebrow: 'Bêta iOS ouverte',
  headline: 'Ramène ta communauté.',
  intro: 'La bêta iOS est ouverte. Crée ta communauté et envoie le lien à tout le monde.',
  joinBeta: 'Rejoins la bêta iOS ↗',
  android: 'Sur Android ? Laisse ton e-mail et on t’enverra un seul message le jour du lancement.',
  waitlist: {
    label: 'Ton e-mail',
    placeholder: 'ton@email.com',
    cta: 'Rejoins la liste d’attente',
    submitting: 'Envoi…',
    success: 'Tu es sur la liste. On t’écrit dès l’ouverture.',
    invalid: 'Ça ne ressemble pas à un e-mail.',
    error: 'Oups, ça n’a pas marché. Tu réessaies ?',
  },
  emailNote: 'On t’écrira seulement pour le lancement.',
  launch: `Lancement public · ${LAUNCH_LABEL_FR}`,
  badges: {
    appStore: {
      label: `App Store — ${LAUNCH_LABEL_FR}`,
      status: LAUNCH_LABEL_FR,
    },
    googlePlay: { label: 'Google Play — bientôt', status: 'Bientôt' },
  },
};

export default download;
