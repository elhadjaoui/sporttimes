import { APP_NAME_DISPLAY } from '@/lib/constants';

// The nav bar and the full-screen menu, shown on every page.
const chrome = {
  homeLabel: `${APP_NAME_DISPLAY} — home`,
  // The links in the desktop nav bar.
  links: {
    how: 'How it works',
    builder: 'Lineup builder',
    story: 'Our story',
    blog: 'Blog',
    getApp: 'Get the app',
  },
  // The names of the two link lists (nav landmarks): the header's pill
  // on a computer, and the chapters in the phone menu.
  navLabels: { main: 'Main', chapters: 'Chapters' },
  // The globe button and the language sheet's title on a phone.
  language: 'Language',
  // The card that opens under "Get the app" on a computer.
  qr: { title: 'Scan to download', body: 'Point your iPhone camera here' },
  menu: 'Menu',
  close: 'Close',
  defaultTagline: 'Pick a chapter to jump to.',
  nowShowing: 'Now showing',
  madeIn: 'Made for organizers',
  launchStatus: 'On the App Store · Android coming',
  pressEsc: { before: 'Press ', key: 'Esc', after: ' to close' },
  // The menu item after the chapters, shown once the blog has articles.
  blog: { name: 'BLOG', tagline: 'Guides for players and organisers.' },
  // Keyed by section id (CHAPTERS in lib/constants.ts).
  chapters: {
    problem: {
      name: 'THE PROBLEM',
      tagline: 'From group chat to community.',
    },
    'how-it-works': {
      name: 'HOW IT WORKS',
      tagline: 'Four steps. One link.',
    },
    builder: {
      name: 'LINEUP BUILDER',
      tagline: 'Your lineup, poster-ready.',
    },
    story: {
      name: 'OUR STORY',
      tagline: 'Why we built SPORTTIMES.',
    },
    faq: {
      name: 'FAQ',
      tagline: 'Questions before kickoff.',
    },
    download: {
      name: 'GET THE APP',
      tagline: 'Bring your community.',
    },
  },
} as const;

export default chrome;
