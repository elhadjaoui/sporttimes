import type { Dictionary } from '@/lib/i18n';

const story: Dictionary['story'] = {
  progressLabel: 'Notre histoire',
  label: 'Notre histoire',
  headline: {
    before: 'Le sport est partout. ',
    accent: 'L’organiser',
    after: ', c’est resté bloqué en 2005.',
  },
  intro:
    'SPORTTIMES est né sur un campus universitaire, avec un étudiant qui voulait juste jouer. Trois choses qu’on voyait tout le temps :',
  chapters: [
    {
      key: '01 · Le campus',
      title: 'Des milliers de joueurs. Aucun moyen de trouver un match.',
      body: 'Sur le campus de l’UM6P, il y avait du monde pour jouer tous les soirs. Pour les trouver, il fallait demander à droite à gauche, rejoindre cinq groupes WhatsApp et espérer qu’assez de monde réponde oui.',
    },
    {
      key: '02 · Le tableur',
      title: 'Les tournois tournent encore sur Excel.',
      body: 'Le tableau des matchs dans un fichier Excel, les scores tapés à la main, une nouvelle version envoyée au groupe après chaque match. Une cellule de travers, et ce ne sont pas les bonnes équipes en finale.',
    },
    {
      key: '03 · Le club',
      title: 'Les clubs galèrent encore à monter un match.',
      body: 'Feuilles d’inscription, relances pour payer, désistements de dernière minute. Chaque événement, tournoi ou match amical mange toute la semaine de quelqu’un.',
    },
  ],
  chat: {
    name: 'Foot UM6P ⚽',
    members: '214 membres',
    messages: [
      { from: '', text: 'on joue ce soir ??' },
      { from: 'Yassine', text: 'peut-être, qui a réservé le terrain' },
      { from: 'Salma', text: 'quel terrain' },
      { from: '', text: 'il en manque encore 4…' },
      { from: 'Akram', text: '👍' },
    ],
  },
  spreadsheet: {
    file: 'tournament_FINAL_v7 (2).xlsx',
    columns: ['Équipe', 'Joués', 'Pts', 'Prochain'],
    teams: ['Lions', 'Aigles', 'Faucons', 'Genoux HS'],
    versus: 'vs {team}',
    unsure: '4 ?',
    unknown: '???',
    note: 'demander les vrais scores à Omar',
  },
  signup: {
    title: 'Tournoi du vendredi : inscris-toi !',
    lines: ['Amin', 'Nabil', 'Ali + 1 ?', '?? (payé / pas payé)', 'Sam'],
  },
  fix: {
    headline: { before: 'Alors on construit ', accent: 'SPORTTIMES.' },
    body: 'Un seul endroit où chaque communauté, campus, club ou bande de potes, organise ses matchs et fait venir du monde sur le terrain. Crée tes matchs dès aujourd’hui. Les tournois et les événements : bientôt.',
    button: 'Ramène ta communauté',
    buttonLabel: 'Ramène ta communauté : télécharge l’app SPORTTIMES',
  },
};

export default story;
