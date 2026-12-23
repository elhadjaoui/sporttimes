import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { body, display } from '@/app/fonts';
import { arabicBody, arabicDisplay } from '@/app/ar/fonts';
import MatchdayGraphic, { type MatchdayGraphicProps } from '@/components/lineup/MatchdayGraphic';
import { defaultTeamName, resolveTeamName } from '@/lib/matchday';

// TEMPORARY, dev only: every kind of share graphic side by side, so the
// design can be checked before the teaser and the builder use it. Delete
// at the end of the matchday editorial project.

export const metadata: Metadata = {
  title: 'Share graphic preview',
  robots: { index: false, follow: false },
};

const EN = {
  when: { day: 'Thu', time: '19:00' },
  where: 'East Field',
  formatLabel: '5-a-side',
  labels: { matchday: 'Matchday', organisedOn: 'Organised on SPORTTIMES', substitutes: 'Subs' },
};

const FIVE: MatchdayGraphicProps['teams'] = [
  { name: 'Thursday FC', kit: 'lime', players: ['Yassine', 'Amin', 'Nabil', 'Salma', 'Akram'] },
  { name: 'Bad Knees', kit: 'white', players: ['Ali', 'Omar', 'Sam', 'Leo', 'Max'] },
];

const withKits = (a: MatchdayGraphicProps['teams'][0]['kit'], b: typeof a) =>
  [
    { ...FIVE[0], kit: a },
    { ...FIVE[1], kit: b },
  ] as MatchdayGraphicProps['teams'];

// Long names (up to 28 characters; NAME_MAX is 32) and long team names.
const ELEVEN: MatchdayGraphicProps['teams'] = [
  {
    name: 'Los Galácticos del Barrio',
    kit: 'orange',
    players: [
      'Jean-Baptiste Dupont-Lefèvre',
      'Mohamed Amine Alaoui',
      'Abdelilah Benkirane',
      'Salma',
      'Christopher Johnson',
      'Akram',
      'Yassine Bounou Jr',
      'Leo',
      'Maximilian Schröder',
      'Nabil',
      'Ali',
    ],
  },
  {
    name: 'Thursday Night Legends United',
    kit: 'blue',
    players: [
      'Omar',
      'Sam',
      'Anas El Ouazzani',
      'Théo',
      'Rachid Benmoussa',
      'Ilyas',
      'Karim',
      'Bartholomew Smith',
      'Zak',
      'Hamza Lahlou',
      'Youssef En-Nesyri',
    ],
  },
];

const AR: MatchdayGraphicProps = {
  format: 'story',
  style: 'night',
  layout: 'list',
  dir: 'rtl',
  when: { day: 'الخميس', time: '19:00' },
  where: 'الملعب الشرقي',
  formatLabel: '5 ضد 5',
  labels: { matchday: 'يوم المباراة', organisedOn: 'نظمت على SPORTTIMES', substitutes: 'احتياط' },
  teams: [
    { name: 'نادي الخميس', kit: 'lime', players: ['ياسين', 'أمين', 'نبيل', 'سلمى', 'أكرم'] },
    { name: defaultTeamName('red', 'ar'), kit: 'red', players: ['علي', 'عمر', 'سامي', 'إلياس', 'مهدي'] },
  ],
};

// 11 a side in Arabic: long names (a 22-character one), a long team name
// and place, and two on the bench.
const AR11: MatchdayGraphicProps = {
  ...AR,
  when: { day: 'الأحد', time: '18:30' },
  where: 'المركب الرياضي محمد الخامس بالدار البيضاء',
  formatLabel: '11 ضد 11',
  teams: [
    {
      name: 'نجوم الحي الشرقي المتحدون',
      kit: 'lime',
      players: [
        'عبد الرحمن بن عبد الله',
        'محمد أمين العلوي',
        'ياسين',
        'سفيان الإدريسي',
        'أمين',
        'نبيل',
        'عبد الإله بنكيران',
        'سلمى',
        'أكرم',
        'حمزة',
        'يوسف النصيري',
      ],
    },
    {
      name: 'الفريق ب',
      kit: 'white',
      players: ['علي', 'عمر', 'سامي', 'إلياس', 'مهدي', 'زكرياء الحمداوي', 'أنس', 'كريم', 'رشيد بنموسى', 'إسماعيل', 'طارق'],
    },
  ],
  substitutes: ['أيوب', 'بلال الشرقاوي'],
};

// The Arabic graphics get the fonts /ar pages load (app/ar/layout.tsx):
// Cairo right after Anton, Noto Sans Arabic right after Inter.
function withArabic(latin: string, arabic: string) {
  const [font, ...fallbacks] = latin.split(', ');
  return [font, arabic, ...fallbacks].join(', ');
}
const arabicFonts = {
  className: `${arabicDisplay.variable} ${arabicBody.variable}`,
  style: {
    '--font-display': withArabic(display.style.fontFamily, arabicDisplay.style.fontFamily),
    '--font-body': withArabic(body.style.fontFamily, arabicBody.style.fontFamily),
  } as CSSProperties,
};

type Item = { caption: string; props: MatchdayGraphicProps; arabic?: boolean; wide?: boolean };

const ITEMS: Item[] = [
  {
    caption: 'Night · list · Story',
    props: { ...EN, format: 'story', style: 'night', layout: 'list', teams: FIVE },
  },
  {
    caption: 'Paper · list · Story (red and blue kits)',
    props: { ...EN, format: 'story', style: 'paper', layout: 'list', teams: withKits('red', 'blue') },
  },
  {
    caption: 'Lime · list · Story (black and white kits)',
    props: { ...EN, format: 'story', style: 'lime', layout: 'list', teams: withKits('black', 'white') },
  },
  {
    caption: 'Night · formation · Story',
    props: { ...EN, format: 'story', style: 'night', layout: 'formation', teams: FIVE },
  },
  {
    caption: 'Arabic · Night · list · Story',
    props: AR,
    arabic: true,
  },
  {
    caption: '11-a-side, long names · Paper · list · Story',
    props: {
      ...EN,
      when: { day: 'Sunday', time: '18:30' },
      where: 'Complexe Sportif Mohammed V',
      formatLabel: '11-a-side',
      format: 'story',
      style: 'paper',
      layout: 'list',
      teams: ELEVEN,
    },
  },
  {
    caption: 'Night · list · Post 4:5',
    props: { ...EN, format: 'post', style: 'night', layout: 'list', teams: FIVE },
  },
  {
    caption: 'Night · link preview 1200×630',
    props: { ...EN, format: 'og', style: 'night', layout: 'list', teams: FIVE },
    wide: true,
  },
  // Edge cases.
  {
    caption: 'No day or time, default names, lime kit on Lime, an open spot',
    props: {
      ...EN,
      when: undefined,
      where: undefined,
      format: 'story',
      style: 'lime',
      layout: 'list',
      teams: [
        { name: resolveTeamName('', 'lime', 'en'), kit: 'lime', players: ['Yassine', 'Amin', '', 'Salma', 'Akram'] },
        { name: resolveTeamName('   ', 'white', 'en'), kit: 'white', players: ['Ali', 'Omar', 'Sam', 'Leo', 'Max'] },
      ],
    },
  },
  {
    caption: '11-a-side · Night · formation · Story (black kit on Night)',
    props: {
      ...EN,
      when: { day: 'Sunday', time: '18:30' },
      formatLabel: '11-a-side',
      format: 'story',
      style: 'night',
      layout: 'formation',
      teams: [ELEVEN[0], { ...ELEVEN[1], kit: 'black' }],
    },
  },
  {
    caption: 'French · 7-a-side · Paper · formation · Post (white kit on Paper)',
    props: {
      when: { day: 'Dimanche', time: '18:30' },
      where: 'City stade',
      formatLabel: '7 contre 7',
      labels: { matchday: 'Jour de match', organisedOn: 'Organisé sur SPORTTIMES' },
      format: 'post',
      style: 'paper',
      layout: 'formation',
      teams: [
        {
          name: defaultTeamName('white', 'fr'),
          kit: 'white',
          players: ['Yassine', 'Amin', 'Nabil', 'Salma', 'Akram', 'Inès', 'Hugo'],
        },
        {
          name: defaultTeamName('orange', 'fr'),
          kit: 'orange',
          players: ['Ali', 'Omar', 'Sam', 'Léo', 'Max', 'Chloé', ''],
        },
      ],
    },
  },
  {
    caption: '13 and 12 players · Night · list · Story (+N after the last name)',
    props: {
      ...EN,
      formatLabel: '11-a-side',
      format: 'story',
      style: 'night',
      layout: 'list',
      teams: [
        { ...ELEVEN[0], players: [...ELEVEN[0].players, 'Extra One', 'Extra Two'] },
        { ...ELEVEN[1], players: [...ELEVEN[1].players, 'Extra Three'] },
      ],
    },
  },
  {
    caption: '13 and 12 players · Paper · formation · Story (+N on the pitch)',
    props: {
      ...EN,
      formatLabel: '11-a-side',
      format: 'story',
      style: 'paper',
      layout: 'formation',
      teams: [
        { ...ELEVEN[0], kit: 'red', players: [...ELEVEN[0].players, 'Extra One', 'Extra Two'] },
        { ...ELEVEN[1], players: [...ELEVEN[1].players, 'Extra Three'] },
      ],
    },
  },
  {
    caption: 'Arabic · Lime · formation · Story',
    props: {
      ...AR,
      style: 'lime',
      layout: 'formation',
      teams: [
        { ...AR.teams[0], kit: 'black' },
        { ...AR.teams[1], name: defaultTeamName('white', 'ar'), kit: 'white' },
      ],
    },
    arabic: true,
  },
  {
    caption: 'French · 6-a-side · Lime · list · Post',
    props: {
      when: { day: 'Aujourd’hui', time: '20:00' },
      where: 'Five de Lyon',
      formatLabel: '6 contre 6',
      labels: { matchday: 'Jour de match', organisedOn: 'Organisé sur SPORTTIMES', substitutes: 'Remplaçants' },
      format: 'post',
      style: 'lime',
      layout: 'list',
      teams: [
        { name: 'Les Chèvres', kit: 'black', players: ['Yassine', 'Amin', 'Nabil', 'Salma', 'Akram', 'Inès'] },
        { name: 'Les Genoux', kit: 'red', players: ['Ali', 'Omar', 'Sam', 'Léo', 'Max', 'Chloé'] },
      ],
      substitutes: ['Hugo', 'Théo', 'Jean-Baptiste Dupont-Lefèvre', 'Maximilien'],
    },
  },
  {
    caption: '11-a-side, long names · Night · list · Post',
    props: {
      ...EN,
      when: { day: 'Thursday', time: '19:00' },
      where: 'Complexe Sportif Mohammed V',
      formatLabel: '11-a-side',
      format: 'post',
      style: 'night',
      layout: 'list',
      teams: ELEVEN,
    },
  },
  {
    caption: '11-a-side · Lime · link preview',
    props: { ...EN, format: 'og', style: 'lime', layout: 'list', formatLabel: '11-a-side', teams: ELEVEN },
    wide: true,
  },
  {
    caption: 'Arabic · Paper · link preview',
    props: { ...AR, format: 'og', style: 'paper' },
    arabic: true,
    wide: true,
  },
  // Long names, Arabic leading and the bench.
  {
    caption: 'Night · list · Story with two on the bench',
    props: { ...EN, format: 'story', style: 'night', layout: 'list', teams: FIVE, substitutes: ['Karim', 'Zak'] },
  },
  {
    caption: 'Arabic · 11-a-side, long names, bench · Night · list · Story',
    props: AR11,
    arabic: true,
  },
  {
    caption: 'Arabic · 11-a-side · Paper · formation · Story',
    props: { ...AR11, style: 'paper', layout: 'formation' },
    arabic: true,
  },
  {
    caption: 'Arabic · 11-a-side, bench · Lime · list · Post',
    props: { ...AR11, format: 'post', style: 'lime' },
    arabic: true,
  },
  {
    caption: 'Arabic · 11-a-side, bench · Lime · formation · Post',
    props: { ...AR11, format: 'post', style: 'lime', layout: 'formation' },
    arabic: true,
  },
  {
    caption: 'Arabic · 11-a-side, bench · Night · link preview',
    props: { ...AR11, format: 'og', style: 'night' },
    arabic: true,
    wide: true,
  },
  {
    caption: 'A Chinese name (the PNG fetches a font, or drops it) · Night · list · Story',
    props: {
      ...EN,
      format: 'story',
      style: 'night',
      layout: 'list',
      teams: [{ ...FIVE[0], players: ['山田太郎', ...FIVE[0].players.slice(1)] }, FIVE[1]],
    },
  },
];

export default function GraphicPreviewPage() {
  if (process.env.NODE_ENV === 'production') notFound();

  return (
    <main
      style={{
        minHeight: '100vh',
        padding: '120px 24px 80px',
        background: '#1b1b1b',
        color: '#F5F5F0',
      }}
    >
      <h1 style={{ font: '600 14px Inter, sans-serif', letterSpacing: '.14em', textTransform: 'uppercase' }}>
        Share graphic preview (dev only)
      </h1>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))',
          gap: 32,
          alignItems: 'start',
          marginTop: 24,
        }}
      >
        {ITEMS.map((item) => (
          <figure
            key={item.caption}
            className={item.arabic ? arabicFonts.className : undefined}
            style={{
              margin: 0,
              gridColumn: item.wide ? 'span 2' : undefined,
              maxWidth: item.wide ? 560 : 320,
              ...(item.arabic ? arabicFonts.style : {}),
            }}
          >
            <MatchdayGraphic {...item.props} />
            <figcaption style={{ font: '600 12px Inter, sans-serif', marginTop: 10, opacity: 0.7 }}>
              {item.caption}
            </figcaption>
          </figure>
        ))}
      </div>
      <h2 style={{ font: '600 14px Inter, sans-serif', letterSpacing: '.14em', textTransform: 'uppercase', marginTop: 64 }}>
        The Night Story at 540px (it scales as one picture)
      </h2>
      <div style={{ maxWidth: 540, marginTop: 24 }}>
        <MatchdayGraphic {...ITEMS[0].props} />
      </div>
    </main>
  );
}
