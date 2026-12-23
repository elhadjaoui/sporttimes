// The lineup builder page (components/builder/) and its image
// (lib/lineupImage.tsx). Three steps: paste the names, check and share
// the graphic, and the optional details. Counted phrases carry every
// plural form (lib/i18n/plural.ts); {n} is the count.
const builder = {
  title: 'Lineup builder: make your football lineup and share it',
  description:
    'Paste the names from the group chat and get two fair teams on a matchday graphic, ready for your Story or WhatsApp. Free, no app or account needed.',
  label: 'Lineup builder',

  // Step 1: the names from the group chat.
  paste: {
    // The accent is drawn in lime.
    headline: { before: 'Make a ', accent: 'lineup.' },
    // The text box's label.
    label: 'Paste the names from the group chat, or type them, one per line.',
    placeholder: 'Yassine\nAmin\nNabil\n…',
    example: 'Try an example',
    clear: 'Clear',
    // What "Try an example" pastes: a list as it comes out of a group
    // chat. lib/i18n/builder.test.ts checks it reads as 11 names.
    exampleText:
      'Sunday 18:30 ⚽ who’s in?\n1. Yassine ✅\n2. Amin\n3. Nabil 👍\n4. Salma\n5. Akram (+1)\n6. Ali\n7. Omar\n8. Sam in\n9. Leo\n10. Max\n11. Karim',
    // The chip under the box: "✓ 10 players · 5-a-side, two teams of 5".
    players: {
      one: '✓ {n} player',
      two: '✓ {n} players',
      few: '✓ {n} players',
      many: '✓ {n} players',
      other: '✓ {n} players',
    },
    // {n} is the players per team.
    split: '{n}-a-side, two teams of {n}',
    open: {
      one: '{n} spot open',
      two: '{n} spots open',
      few: '{n} spots open',
      many: '{n} spots open',
      other: '{n} spots open',
    },
    subs: { one: '+{n} sub', two: '+{n} subs', few: '+{n} subs', many: '+{n} subs', other: '+{n} subs' },
    // Names past two teams of 11 and a full bench.
    dropped: {
      one: '{n} name didn’t fit',
      two: '{n} names didn’t fit',
      few: '{n} names didn’t fit',
      many: '{n} names didn’t fit',
      other: '{n} names didn’t fit',
    },
    tooFew: 'Add at least two names to make the teams.',
    makeTeams: 'Make the teams',
    emptyPitch: 'or start from an empty pitch',
  },

  // The other way in: tap a spot on an empty pitch, type a name.
  pitch: {
    headline: { before: 'Fill the ', accent: 'pitch.' },
    intro: 'Tap a spot, type a name.',
    format: 'Format',
    // {n} is the number of players per team.
    formatOption: '{n}v{n}',
    playerName: 'Player name',
    openSpot: 'Open spot',
    // Read out for a filled spot. {name} is the player.
    editSpot: 'Change {name}',
    // {count} filled spots out of {total}.
    filled: '{count}/{total} players',
    done: 'See the graphic',
    paste: 'or paste the names instead',
  },

  // Step 2: the graphic is the screen.
  check: {
    headline: { before: 'Check & ', accent: 'share.' },
    intro: 'Shuffle until the teams look fair, swap anyone you like, pick a style. Then share.',
    editNames: 'Edit names',
    editPitch: 'Back to the pitch',
    // The tabs above the graphic: the Story (9:16), the Post (4:5) and
    // the link preview the chat shows under the link.
    view: 'Image',
    formats: { story: 'Story', post: 'Post', og: 'Link' },
    shuffle: 'Shuffle',
    swap: 'Swap',
    details: 'Details',
    // Read out after a shuffle.
    shuffled: 'New teams.',
    swapHint: 'Tap two names to swap them.',
    picked: '{name} picked. Tap another name to swap.',
    swapped: 'Swapped {a} and {b}.',
    openSpot: 'Open spot',
    style: 'Style',
    styles: { night: 'Night', paper: 'Paper', lime: 'Lime' },
    layout: 'Layout',
    layouts: { list: 'List', formation: 'Pitch' },
    // The main button: the phone's share sheet with the image; computers
    // download it. On the Link tab it shares the link.
    share: 'Share',
    download: 'Download image',
    shareLink: 'Share link',
    whatsapp: 'Copy for WhatsApp',
    copyLink: 'Copy link',
    copied: 'Copied. Paste it in the group chat.',
    // On the copy button for a moment.
    copiedShort: 'Copied',
    linkCopied: 'Link copied.',
    downloaded: 'Image downloaded.',
    preparing: 'Making the image…',
    // The image arrived after the phone stopped waiting for the tap.
    tapAgain: 'Your image is ready. Tap Share again.',
    failed: 'Couldn’t make the image. Try again?',
    // Read out when the clipboard is blocked; the text then shows,
    // selected, under the label `copyHere`.
    copyBlocked: 'Couldn’t copy here. The text is selected below: copy it from there.',
    copyHere: 'Copy it from here:',
    // When the link (?l=) can't hold everything. The image is drawn from
    // the link, so it leaves the same out; the graphic on screen and the
    // WhatsApp text keep everything.
    linkSubs: {
      one: '{n} sub won’t show in the image and link you share.',
      two: '{n} subs won’t show in the image and link you share.',
      few: '{n} subs won’t show in the image and link you share.',
      many: '{n} subs won’t show in the image and link you share.',
      other: '{n} subs won’t show in the image and link you share.',
    },
    linkShort: 'Long names are shortened in the image and link you share.',
    // Sent with the link by the phone's share sheet.
    shareText: 'The lineup 👇',
  },

  // Step 3, optional: names, kits, when and where.
  details: {
    title: 'Details',
    intro: 'Optional. Skip it and the defaults read fine.',
    teams: 'Teams',
    // {n} is 1 or 2; {team} the team's name as the graphic shows it.
    teamName: 'Team {n} name',
    kit: '{team} kit',
    kits: { lime: 'Lime', white: 'White', red: 'Red', blue: 'Blue', orange: 'Orange', black: 'Black' },
    when: 'When',
    day: 'Day',
    time: 'Time',
    today: 'Today',
    tomorrow: 'Tomorrow',
    pickDay: 'Pick a day',
    otherTime: 'Other',
    where: 'Where',
    wherePlaceholder: 'East Field (optional)',
    done: 'Done',
    close: 'Close',
  },

  // A lineup opened from a link.
  shared: {
    headline: { before: 'Here’s the ', accent: 'lineup.' },
    intro: 'Someone made this lineup with SPORTTIMES. Make your own in ten seconds.',
    makeOwn: 'Make your own',
    editThis: 'or edit this one',
  },

  // The card after a share, and on a shared lineup.
  app: {
    title: 'Running this every week?',
    body: 'Your community fills the lineup itself in the app.',
  },

  // The share graphic's own words (components/lineup/MatchdayGraphic.tsx
  // and the PNG): the top label, the footer line, the format, where {n}
  // is the number of players per team, and the label of the bench line.
  graphic: {
    matchday: 'Matchday',
    organisedOn: 'Organised on SPORTTIMES',
    formatLabel: '{n}-a-side',
    substitutes: 'Subs',
  },
} as const;

export default builder;
