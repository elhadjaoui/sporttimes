import { APP_NAME_DISPLAY } from '@/lib/constants';

// The nav bar and the full-screen menu, shown on every page.
const chrome = {
  homeLabel: `${APP_NAME_DISPLAY} — home`,
  // The links in the desktop nav bar.
  links: { how: 'How it works', builder: 'Lineup builder', getApp: 'Get the app' },
  menu: 'Menu',
  close: 'Close',
  navigation: 'Navigation · {count} chapters',
  defaultTagline: 'Pick a chapter to jump to.',
  nowShowing: 'Now showing',
  madeIn: 'Made for organizers',
  launchStatus: 'On the App Store · Android coming',
  chapterRange: 'Chapters · 01 — {count}',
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
      tagline: 'Three steps. One link.',
    },
    builder: {
      name: 'LINEUP BUILDER',
      tagline: 'Your lineup, poster-ready.',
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
