import type { Dictionary } from '@/lib/i18n';

const builderTeaser: Dictionary['builderTeaser'] = {
  progressLabel: 'Créateur de compo',
  label: 'Créateur de compo · sans l’app',
  headline: 'Colle les prénoms. Poste la compo.',
  body: 'Copie la liste du groupe et colle-la. On choisit le format, on équilibre les équipes et on te fait un visuel de match qui donne envie d’être posté.',
  steps: ['Colle', 'Mélange', 'Partage'],
  button: 'Faire ma compo →',
  graphic: {
    teams: { a: 'FC du Jeudi', b: 'Genoux Fragiles' },
    when: { day: 'Jeudi', time: '19:00' },
    where: 'Terrain Est',
    formatLabel: '5 contre 5',
    matchday: 'Jour de match',
    organisedOn: 'Organisé sur SPORTTIMES',
  },
};

export default builderTeaser;
