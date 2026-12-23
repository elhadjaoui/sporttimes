import type { Dictionary } from '@/lib/i18n';

const download: Dictionary['download'] = {
  progressLabel: 'L’app',
  eyebrow: 'Sur l’App Store',
  headline: { before: 'Ramène ta ', accent: 'communauté.' },
  intro: 'Crée ta communauté, publie le premier match et envoie le lien à tout le monde.',
  android: 'Sur Android ? Laisse ton e-mail et on t’enverra un seul message le jour du lancement.',
  waitlist: {
    label: 'Ton e-mail',
    placeholder: 'ton@email.com',
    cta: 'Rejoins la liste d’attente',
    submitting: 'Envoi…',
    success: 'Tu es sur la liste. On t’écrit dès qu’Android est prêt.',
    invalid: 'Ça ne ressemble pas à un e-mail.',
    error: 'Oups, ça n’a pas marché. Tu réessaies ?',
  },
  emailNote: 'On t’écrira seulement pour le lancement Android.',
};

export default download;
