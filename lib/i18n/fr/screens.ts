import type { Dictionary } from '@/lib/i18n';

const screens: Dictionary['screens'] = {
  community: 'Five du jeudi',
  members: '{count} membres',
  invite: 'Inviter',
  next: 'Prochain match',
  place: 'Stade Suzanne-Lenglen',
  time: 'Jeu. · 20 h',
  format: '5 contre 5',
  labels: { place: 'Lieu', time: 'Heure', community: 'Communauté', format: 'Format' },
  count: '{count}/10',
  open: 'Place libre',
  names: ['Yanis', 'Lucas', 'Mehdi', 'Hugo', 'Karim', 'Théo', 'Nassim', 'Enzo', 'Bilal', 'Adam'],
  chat: {
    group: 'Five du jeudi ⚽',
    shared: 'Jeudi 20 h, voilà la compo 👇',
    replies: ['Présent ✅', 'Je ramène le ballon'],
    caption: 'Compo · {count}/10',
  },
};

export default screens;
