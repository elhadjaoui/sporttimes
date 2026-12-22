// What the coded app screens show (components/phones): one sample
// community and match, with first names plausible for this page's readers.
const screens = {
  community: 'Thursday Five',
  // {count} is always 23.
  members: '{count} members',
  invite: 'Invite',
  next: 'Next match',
  place: 'Hackney Marshes',
  time: 'Thu · 20:00',
  format: '5v5',
  labels: { place: 'Location', time: 'Time', community: 'Community', format: 'Match format' },
  // Filled spots out of 10.
  count: '{count}/10',
  // Read out for an open spot.
  open: 'Open spot',
  // Ten first names, in the order they fill the lineup.
  names: ['Sam', 'Leo', 'Omar', 'Theo', 'Adam', 'Noah', 'Ilyes', 'Jack', 'Ryan', 'Max'],
  chat: {
    group: 'Thursday Five ⚽',
    shared: 'Thursday 20:00, here’s the lineup 👇',
    // From names[1] and names[2].
    replies: ['In ✅', 'I’ll bring a ball'],
    caption: 'Lineup · {count}/10',
  },
} as const;

export default screens;
