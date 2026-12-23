// The lineup builder page (components/builder/LineupBuilder.tsx) and its
// image (lib/lineupImage.tsx).
const builder = {
  title: 'Lineup builder: make your football lineup and share it',
  description:
    'Make a 5, 6, 7 or 11-a-side football lineup in your browser and share it in the group chat. Free, no app or account needed.',
  eyebrow: 'Lineup builder',
  headline: 'Make your lineup.',
  intro: 'Pick the format, tap a spot, type a name. Then share it in the group chat.',
  // When someone opens a lineup from a link.
  sharedHeadline: 'Here’s the lineup.',
  sharedIntro: 'Someone made this lineup with SPORTTIMES. Make your own, or run every match in the app.',
  format: 'Format',
  // {n} is the number of players per team.
  formatOption: '{n}v{n}',
  // The teams' names when left empty.
  teamA: 'Team A',
  teamB: 'Team B',
  teamName: 'Team name',
  place: 'Where',
  placePlaceholder: 'Pitch, park, sports hall…',
  time: 'When',
  timePlaceholder: 'Thursday 20:00',
  playerName: 'Player name',
  openSpot: 'Open spot',
  // Read out for a filled spot. {name} is the player.
  editSpot: 'Change {name}',
  // {count} filled spots out of {total}.
  filled: '{count}/{total} players',
  share: 'Share',
  copied: 'Link copied',
  // Labels the link shown when it can't be copied.
  copyLink: 'Copy this link',
  download: 'Download image',
  downloadFailed: 'Couldn’t make the image. Try again?',
  clear: 'Start over',
  makeOwn: 'Make your own',
  runInApp: 'Run it every week in the app',
  // Sent with the link by the phone's share sheet.
  shareText: 'The lineup 👇',
} as const;

export default builder;
