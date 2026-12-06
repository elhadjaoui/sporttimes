// No dates: nothing here may promise a release the app hasn't scheduled.
import type { Dictionary } from '@/lib/i18n';

const roadmap: Dictionary['roadmap'] = {
  progressLabel: 'À venir',
  eyebrow: 'Feuille de route',
  headline: { before: '', accent: 'Bientôt', after: ' sur le terrain.' },
  magnetLabel: 'Détails : {name}',
  tooltipMeta: '{seq} · {status}',
  cardMeta: { before: '{seq} · ', after: '' },
  features: {
    'more-sports': {
      name: 'Plus de sports',
      status: 'Bientôt',
      summary: 'Le catalogue grandit avec la communauté.',
      bullets: [
        'Le foot est dispo aujourd’hui',
        'Six autres sports annoncés pour bientôt',
        'Basket, Volley, Handball, Padel, Futsal, Rugby',
        'Le même moteur de compo, tous les formats',
      ],
      statusNote: 'Pas encore de dates.',
    },
    tournaments: {
      name: 'Tournois',
      status: 'Bientôt',
      summary:
        'Organise des tournois complets dans ta communauté — sans tableur.',
      bullets: [
        'Élimination directe, double élimination, poules',
        'Têtes de série selon l’historique des matchs',
        'Tableau en direct, visible par tous',
        'Affiche de finale à partager',
      ],
      statusNote: 'Pas encore de date.',
    },
    'match-chat': {
      name: 'Chat du match',
      status: 'Bientôt',
      summary:
        'Une discussion pour un seul match — elle se tait au coup de sifflet final.',
      bullets: [
        'S’ouvre dès que le match est créé',
        'S’archive après le coup de sifflet final',
        'Désistements et confirmations en direct',
        'Fini les groupes qui envahissent ta vie',
      ],
      statusNote: 'Pas encore de date.',
    },
    attendance: {
      name: 'Suivi des présences',
      status: 'Bientôt',
      summary:
        'Sache qui vient vraiment, semaine après semaine — sans tableur.',
      bullets: [
        'Note qui était là après chaque match',
        'Le bilan de chaque joueur sur la saison',
        'Repère les fidèles et ceux qui posent des lapins',
        'Plus besoin de tenir les comptes de tête',
      ],
      statusNote: 'Pas encore de date.',
    },
  },
};

export default roadmap;
