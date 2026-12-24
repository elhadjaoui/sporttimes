// Homepage section 4 (components/sections/BuilderTeaser.tsx): the way in
// to the lineup builder, shown working in a scripted demo
// (components/sections/BuilderDemo.tsx).
const builderTeaser = {
  progressLabel: 'Lineup builder',
  label: 'Lineup builder · no app needed',
  headline: 'Paste the names. Post the lineup.',
  body: 'From the group chat to a matchday graphic in ten seconds.',
  // The three numbered steps; each lights up as the demo reaches it.
  steps: ['Paste', 'Make teams', 'Share'],
  button: 'Make a lineup',
  // The demo, a browser window on the builder: the list from the group
  // chat is pasted, its names fly into the graphic, the share sheet comes
  // up and the graphic is posted. It is decorative; screen readers hear
  // `description` instead.
  demo: {
    description:
      'A short demo of the lineup builder: ten names pasted from the group chat become two teams on a matchday graphic, which is then posted to a Story.',
    pasteTitle: 'Paste the names',
    // The list as it was pasted: the chat's question (dimmed, the builder
    // skips it), then one line per player.
    chat: 'Sunday 18:30 ⚽ who’s in?',
    lines: [
      '1. Yassine ✅',
      '2. Amin',
      '3. Nabil 👍',
      '4. Salma',
      '5. Akram',
      '6. Ali',
      '7. Omar',
      '8. Sam',
      '9. Leo',
      '10. Max',
    ],
    // The names the builder reads from those lines (lib/pasteNames.ts),
    // in the same order; each must appear in its line, as typed there.
    // lib/i18n/builderTeaser.test.ts checks both.
    names: ['Yassine', 'Amin', 'Nabil', 'Salma', 'Akram', 'Ali', 'Omar', 'Sam', 'Leo', 'Max'],
    found: '✓ 10 players · 5-a-side',
    // The share sheet's four buttons.
    share: { story: 'Story', whatsapp: 'WhatsApp', link: 'Copy link', save: 'Save' },
    toast: 'Posted to your Story ✓',
  },
  // The graphic the demo fills (MatchdayGraphic). The teams take their
  // kits' default names (Team Lime, Team White: lib/matchday.ts).
  graphic: {
    when: { day: 'Sunday', time: '18:30' },
    formatLabel: '5-a-side',
    matchday: 'Matchday',
    organisedOn: 'Organised on SPORTTIMES',
  },
} as const;

export default builderTeaser;
