// Our story (components/sections/Story.tsx): why SPORTTIMES exists, in
// three chapters, each beside a piece of "evidence" (a group chat, a
// spreadsheet, a sign-up sheet). The evidence is decoration hidden from
// screen readers: the chapter text carries the meaning.
const story = {
  progressLabel: 'Our story',
  label: 'Our story',
  // accent sits on the lime highlighter.
  headline: {
    before: 'Sport is everywhere. ',
    accent: 'Organising it',
    after: ' is stuck in 2005.',
  },
  intro:
    'SPORTTIMES started on a university campus, with a student who just wanted to play. Three things we kept seeing:',
  chapters: [
    {
      key: '01 · The campus',
      title: 'Thousands of players. No way to find a game.',
      body: 'On the UM6P campus there were people who wanted to play every night. Finding them meant asking around, joining five group chats and hoping enough people said yes.',
    },
    {
      key: '02 · The spreadsheet',
      title: 'Tournaments still run on Excel.',
      body: 'Brackets in a spreadsheet, scores typed in by hand, a new version sent to the group after every match. One wrong cell and the final has the wrong teams.',
    },
    {
      key: '03 · The club',
      title: 'Clubs still struggle to put on a match.',
      body: 'Sign-up sheets, payment reminders, last-minute dropouts. Every event, tournament or friendly match costs someone their whole week.',
    },
  ],
  // Chapter 1's evidence: a group chat. An empty `from` is the reader's
  // own message.
  chat: {
    name: 'Football UM6P ⚽',
    members: '214 members',
    messages: [
      { from: '', text: 'anyone playing tonight??' },
      { from: 'Yassine', text: 'maybe, who booked the pitch' },
      { from: 'Salma', text: 'which pitch' },
      { from: '', text: 'we need 4 more…' },
      { from: 'Akram', text: '👍' },
    ],
  },
  // Chapter 2's evidence: the tournament spreadsheet. The file name stays
  // English in every language. Teams in table order; the second one is
  // struck out.
  spreadsheet: {
    file: 'tournament_FINAL_v7 (2).xlsx',
    columns: ['Team', 'Played', 'Pts', 'Next'],
    teams: ['Lions', 'Eagles', 'Falcons', 'Bad Knees'],
    // {team} is one of the teams above.
    versus: 'vs {team}',
    unsure: '4?',
    unknown: '???',
    note: 'ask Omar for the real scores',
  },
  // Chapter 3's evidence: a sign-up sheet taped to a wall. Lines 2 and 5
  // are crossed out, line 4 is in red; a sixth line is left empty.
  signup: {
    title: 'Friday tournament: sign up!',
    lines: ['Amin', 'Nabil', 'Ali + 1?', '?? (paid / not paid)', 'Sam'],
  },
  // The dark band that closes the story. Tournaments and events are not in
  // the app yet: say "coming", no dates.
  fix: {
    headline: { before: 'So we’re building ', accent: 'SPORTTIMES.' },
    body: 'One place for any community, whether a campus, a club or a group of friends, to create matches and bring people onto the pitch. Create matches today. Tournaments and events: coming.',
    // The App Store button: its visible text, then its spoken name (which
    // starts with the visible text).
    button: 'Bring your community',
    buttonLabel: 'Bring your community: get SPORTTIMES on the App Store',
  },
} as const;

export default story;
