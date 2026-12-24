import type { Dictionary } from '@/lib/i18n';

const builderTeaser: Dictionary['builderTeaser'] = {
  progressLabel: 'Créateur de compo',
  label: 'Créateur de compo · sans l’app',
  headline: 'Colle les prénoms. Poste la compo.',
  body: 'Du groupe WhatsApp au visuel du match, en dix secondes.',
  steps: ['Colle', 'Fais les équipes', 'Partage'],
  button: 'Faire ma compo',
  demo: {
    description:
      'Courte démo du créateur de compo : dix prénoms collés depuis le groupe WhatsApp deviennent deux équipes sur un visuel de match, publié ensuite en story.',
    pasteTitle: 'Colle les prénoms',
    chat: 'Dimanche 18 h 30 ⚽ qui est dispo ?',
    lines: [
      '1. Yassine ✅',
      '2. Amin',
      '3. Nabil 👍',
      '4. Salma',
      '5. Akram',
      '6. Ali',
      '7. Omar',
      '8. Sam',
      '9. Léo',
      '10. Max',
    ],
    names: ['Yassine', 'Amin', 'Nabil', 'Salma', 'Akram', 'Ali', 'Omar', 'Sam', 'Léo', 'Max'],
    found: '✓ 10 joueurs · 5 contre 5',
    share: { story: 'Story', whatsapp: 'WhatsApp', link: 'Copier le lien', save: 'Enregistrer' },
    toast: 'Posté dans ta story ✓',
  },
  graphic: {
    when: { day: 'Dimanche', time: '18:30' },
    formatLabel: '5 contre 5',
    matchday: 'Jour de match',
    organisedOn: 'Organisé sur SPORTTIMES',
  },
};

export default builderTeaser;
