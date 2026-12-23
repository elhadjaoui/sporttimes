import { mkdtempSync, symlinkSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { inflateSync } from 'node:zlib';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { drawnArabicWords } from '@/lib/arabicShaping';
import { emptyLineup, type Format, type Lineup } from '@/lib/lineup';
import { encodeLineup } from '@/lib/lineupCodec';
import { drawnTexts, fetchedGlyphs, lineupGraphic, lineupImage } from '@/lib/lineupImage';
import { defaultTeamName, type MatchdayGraphicData } from '@/lib/matchday';
import { GET } from '@/app/lineup-image/route';

// No test goes online: the renderer's fetches (fonts for characters the
// bundled fonts lack, twemoji for emoji) fail unless a test answers them.
const offline = () => Promise.reject(new Error('offline'));
beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(offline));
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

// A fetch that answers twemoji requests with a small SVG.
const twemoji = (url: string) =>
  url.includes('twemoji')
    ? Promise.resolve(
        new Response('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><circle cx="18" cy="18" r="16" fill="#e5484d"/></svg>'),
      )
    : offline();

function lineupWith(format: Format, a: string, b: string, extra: Partial<Lineup> = {}): Lineup {
  const l = emptyLineup(format);
  return {
    ...l,
    players: [l.players[0].map(() => a), l.players[1].map(() => b)],
    ...extra,
  };
}

const FIVE: MatchdayGraphicData['teams'] = [
  { name: 'Thursday FC', kit: 'lime', players: ['Yassine', 'Amin', 'Nabil', 'Salma', 'Akram'] },
  { name: 'Bad Knees', kit: 'white', players: ['Ali', 'Omar', 'Sam', 'Leo', 'Max'] },
];

const GRAPHIC: MatchdayGraphicData = {
  format: 'story',
  style: 'night',
  layout: 'list',
  when: { day: 'Thu', time: '19:00' },
  where: 'East Field',
  formatLabel: '5-a-side',
  teams: FIVE,
  labels: { matchday: 'Matchday', organisedOn: 'Organised on SPORTTIMES' },
};

// Long names (20 characters), with a long place and team names.
const ELEVEN: MatchdayGraphicData = {
  ...GRAPHIC,
  when: { day: 'Sunday', time: '18:30' },
  where: 'Complexe Sportif Mohammed V',
  formatLabel: '11-a-side',
  teams: [
    {
      name: 'Los Galácticos del Barrio',
      kit: 'orange',
      players: Array.from({ length: 11 }, (_, i) => `Jean-Baptiste Dupo${String(i).padStart(2, '0')}`),
    },
    {
      name: 'Thursday Night Legends United',
      kit: 'blue',
      players: Array.from({ length: 11 }, () => 'WWWWWWWWWWWWWWWWWWWW'),
    },
  ],
};

const ARABIC: MatchdayGraphicData = {
  ...GRAPHIC,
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

// 11 a side in Arabic, with long names and a bench.
const ARABIC_ELEVEN: MatchdayGraphicData = {
  ...ARABIC,
  when: { day: 'الأحد', time: '18:30' },
  where: 'المركب الرياضي محمد الخامس',
  formatLabel: '11 ضد 11',
  teams: [
    {
      name: 'نجوم الحي الشرقي المتحدون',
      kit: 'lime',
      players: ['عبد الرحمن بن عبد الله', 'محمد أمين العلوي', 'ياسين', 'سفيان الإدريسي', 'أمين', 'نبيل', 'عبد الإله بنكيران', 'سلمى', 'أكرم', 'حمزة', 'يوسف النصيري'],
    },
    {
      name: 'الفريق ب',
      kit: 'white',
      players: ['علي', 'عمر', 'سامي', 'إلياس', 'مهدي', 'زكرياء الحمداوي', 'أنس', 'كريم', 'رشيد بنموسى', 'إسماعيل', 'طارق'],
    },
  ],
  substitutes: ['أيوب', 'بلال الشرقاوي'],
};

async function png(graphic: MatchdayGraphicData) {
  const res = await lineupImage(graphic);
  const buffer = new Uint8Array(await res.arrayBuffer());
  expect(buffer.byteLength).toBeGreaterThan(1000);
  return buffer;
}

// A PNG's width and height, from its header.
function pngSize(image: Uint8Array) {
  expect([...image.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
  const header = new DataView(image.buffer, image.byteOffset + 16, 8);
  return { width: header.getUint32(0), height: header.getUint32(4) };
}

// The colour of a PNG's top-left pixel, as #RRGGBB: the first pixel of the
// first row is stored as it is, whatever the row's filter.
function cornerColour(image: Uint8Array) {
  const view = new DataView(image.buffer, image.byteOffset);
  const colourType = image[25];
  const data: Uint8Array[] = [];
  for (let at = 8; at < image.length; ) {
    const length = view.getUint32(at);
    const type = String.fromCharCode(...image.subarray(at + 4, at + 8));
    if (type === 'IDAT') data.push(image.subarray(at + 8, at + 8 + length));
    at += 12 + length;
  }
  expect([2, 6]).toContain(colourType);
  const pixels = inflateSync(Buffer.concat(data));
  return '#' + [...pixels.subarray(1, 4)].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase();
}

// A PNG's pixels (8-bit RGB or RGBA), its rows unfiltered.
function decode(image: Uint8Array) {
  const view = new DataView(image.buffer, image.byteOffset, image.byteLength);
  const { width, height } = pngSize(image);
  expect(image[24]).toBe(8);
  const channels = image[25] === 6 ? 4 : 3;
  const data: Uint8Array[] = [];
  for (let at = 8; at < image.length; ) {
    const length = view.getUint32(at);
    if (String.fromCharCode(...image.subarray(at + 4, at + 8)) === 'IDAT') {
      data.push(image.subarray(at + 8, at + 8 + length));
    }
    at += 12 + length;
  }
  const raw = inflateSync(Buffer.concat(data));
  const stride = width * channels;
  const out = new Uint8Array(height * stride);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const line = y * (stride + 1) + 1;
    for (let x = 0; x < stride; x++) {
      const a = x >= channels ? out[y * stride + x - channels] : 0;
      const b = y > 0 ? out[(y - 1) * stride + x] : 0;
      const c = x >= channels && y > 0 ? out[(y - 1) * stride + x - channels] : 0;
      const p = a + b - c;
      const paeth =
        Math.abs(p - a) <= Math.abs(p - b) && Math.abs(p - a) <= Math.abs(p - c)
          ? a
          : Math.abs(p - b) <= Math.abs(p - c)
            ? b
            : c;
      const predictor = [0, a, b, (a + b) >> 1, paeth][filter];
      out[y * stride + x] = (raw[line + x] + predictor) & 255;
    }
  }
  return { width, height, at: (x: number, y: number) => out.subarray((y * width + x) * channels, (y * width + x) * channels + 3) };
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

// The share of pixels in a band of rows (fractions of the height) and of
// columns that are near `colour`, or (with `not`) far from it.
function share(
  image: ReturnType<typeof decode>,
  colour: string,
  rows: [number, number],
  { not = false, columns = [0, 1] as [number, number] } = {},
) {
  const target = rgb(colour);
  let hits = 0;
  let total = 0;
  for (let y = Math.floor(rows[0] * image.height); y < rows[1] * image.height; y += 2) {
    for (let x = Math.floor(columns[0] * image.width); x < columns[1] * image.width; x += 2) {
      const [r, g, b] = image.at(x, y);
      const near = Math.hypot(r - target[0], g - target[1], b - target[2]) < 60;
      if (near !== not) hits++;
      total++;
    }
  }
  return hits / total;
}

const LIME = '#D4FF3A';

describe('lineupImage', () => {
  it.each([
    ['story', 1080, 1920],
    ['post', 1080, 1350],
    ['og', 1200, 630],
  ] as const)('draws the %s at %i × %i', async (format, width, height) => {
    expect(pngSize(await png({ ...GRAPHIC, format }))).toEqual({ width, height });
  });

  it.each([
    ['night', '#0B0B0B'],
    ['paper', '#F3F1EA'],
    ['lime', '#D4FF3A'],
  ] as const)('draws the %s style on its flat colour', async (style, colour) => {
    expect(cornerColour(await png({ ...GRAPHIC, style }))).toBe(colour);
  });

  it('draws the formation on the pitch', async () => {
    const image = await png({ ...GRAPHIC, layout: 'formation' });
    expect(pngSize(image)).toEqual({ width: 1080, height: 1920 });
  });

  it('draws 11 a side with long names, as a list and on the pitch', async () => {
    expect(pngSize(await png(ELEVEN))).toEqual({ width: 1080, height: 1920 });
    expect(pngSize(await png({ ...ELEVEN, format: 'post', style: 'paper' }))).toEqual({
      width: 1080,
      height: 1350,
    });
    await png({ ...ELEVEN, layout: 'formation', teams: [ELEVEN.teams[0], { ...ELEVEN.teams[1], kit: 'black' }] });
  });

  it('marks the players beyond 11 with +N', async () => {
    const more = { ...FIVE[0], players: [...ELEVEN.teams[0].players, 'Extra One', 'Extra Two'] };
    await png({ ...ELEVEN, teams: [more, ELEVEN.teams[1]] });
    await png({ ...ELEVEN, layout: 'formation', teams: [more, ELEVEN.teams[1]] });
  });

  it('draws an Arabic graphic in every format', async () => {
    expect(pngSize(await png(ARABIC))).toEqual({ width: 1080, height: 1920 });
    await png({ ...ARABIC, format: 'post', style: 'lime', layout: 'formation' });
    await png({ ...ARABIC, format: 'og', style: 'paper' });
  });

  it('draws Arabic names on an English graphic, and Latin ones on an Arabic graphic', async () => {
    await png({ ...GRAPHIC, teams: ARABIC.teams });
    await png({ ...ARABIC, teams: FIVE });
  });

  it('draws MATCHDAY as the headline with no day or time, and open spots', async () => {
    await png({
      ...GRAPHIC,
      when: undefined,
      where: undefined,
      teams: [{ ...FIVE[0], players: ['Yassine', '', '', 'Salma', ''] }, FIVE[1]],
    });
  });

  it('draws a name with ڭ', async () => {
    // Cairo lacks it: the renderer's font fetch fails offline, and says so.
    vi.spyOn(console, 'error').mockImplementation(() => {});
    await png({ ...ARABIC, teams: [{ ...ARABIC.teams[0], players: ['ڭمال'] }, ARABIC.teams[1]] });
  });

  it('draws an emoji in a team name, fetched from twemoji', async () => {
    vi.stubGlobal('fetch', vi.fn(twemoji));
    await png({ ...GRAPHIC, teams: [{ ...FIVE[0], name: 'Team ⚽' }, FIVE[1]] });
    expect(vi.mocked(fetch).mock.calls[0][0]).toContain('twemoji');
  });

  // Blank or broken images would pass the size checks above: these look
  // at the pixels.
  it.each([
    ['a Night Story', GRAPHIC],
    ['a Paper Story', { ...GRAPHIC, style: 'paper' as const }],
    ['an Arabic 11-a-side Story', null],
  ])('draws the time in lime and fills the lists in %s', async (_, graphic) => {
    const image = decode(await png(graphic ?? ARABIC_ELEVEN));
    const background = graphic?.style === 'paper' ? '#F3F1EA' : '#0B0B0B';
    // The headline (the time in lime, or on the lime highlighter), below
    // the top row's MATCHDAY.
    expect(share(image, LIME, [0.08, 0.38])).toBeGreaterThan(0.02);
    // The two lists: kit bars, crests and names.
    expect(share(image, background, [0.45, 0.88], { not: true })).toBeGreaterThan(0.05);
  });

  it('draws the link preview’s time in lime on the start side and the lists on the end side', async () => {
    const image = decode(await png({ ...GRAPHIC, format: 'og' }));
    expect(share(image, LIME, [0.15, 0.75], { columns: [0, 0.4] })).toBeGreaterThan(0.02);
    expect(share(image, '#0B0B0B', [0.1, 0.9], { not: true, columns: [0.5, 1] })).toBeGreaterThan(0.05);
  });

  it('draws the bench in every format and layout', async () => {
    const bench = { substitutes: ['Karim', 'Zak'] };
    for (const graphic of [
      { ...GRAPHIC, ...bench },
      { ...GRAPHIC, ...bench, format: 'post' as const },
      { ...GRAPHIC, ...bench, format: 'og' as const },
      { ...GRAPHIC, ...bench, layout: 'formation' as const },
      { ...ARABIC_ELEVEN, ...bench },
    ]) {
      const texts = await drawnTexts({ ...graphic, labels: { ...graphic.labels, substitutes: 'Subs' } });
      expect(texts).toEqual(expect.arrayContaining(['Subs', 'Karim', 'Zak']));
    }
    expect(await drawnTexts(GRAPHIC)).not.toContain('Subs');
  });

  it('cuts a long bench with an ellipsis on its one line', async () => {
    const names = Array.from({ length: 11 }, (_, i) => `Substitute Number ${i + 1}`);
    const texts = await drawnTexts({ ...GRAPHIC, substitutes: names });
    expect(texts).toContain(names[0]);
    expect(texts).not.toContain(names[10]);
    expect(texts.some((t) => t.endsWith('…') && names.some((name) => name.startsWith(t.slice(0, -1))))).toBe(true);
  });
});

describe('lineupImage long names', () => {
  const LATIN = 'Jean-Baptiste Dupont-Lefèvre';
  const ARABIC_NAME = 'عبد الرحمن بن عبد الله';
  const eleven = (name: string): MatchdayGraphicData => ({
    ...ELEVEN,
    teams: [{ ...ELEVEN.teams[0], players: [name, ...ELEVEN.teams[0].players.slice(1)] }, ELEVEN.teams[1]],
  });

  it('cuts a long Latin name to its column with an ellipsis', async () => {
    const texts = await drawnTexts(eleven(LATIN));
    expect(texts).not.toContain(LATIN);
    const cut = texts.find((t) => t.startsWith('Jean-Baptiste'));
    expect(cut).toMatch(/…$/);
    expect(LATIN.startsWith(cut!.slice(0, -1))).toBe(true);
    // The bench's smaller line has the room for it whole.
    expect(await drawnTexts({ ...GRAPHIC, substitutes: [LATIN] })).toContain(LATIN);
  });

  // The nodes a text is drawn as, joined, to look for in drawnTexts().
  const drawn = (value: string) => drawnArabicWords(value).flat().join('|');

  it('cuts a long Arabic name after its last whole word that fits, with an ellipsis', async () => {
    const texts = (await drawnTexts(eleven(ARABIC_NAME))).join('|');
    expect(texts).not.toContain(drawn(ARABIC_NAME));
    const words = ARABIC_NAME.split(' ');
    const kept = [1, 2, 3, 4].filter((n) => texts.includes(drawn(words.slice(0, n).join(' ') + '…')));
    expect(kept).toHaveLength(1);
  });

  it('cuts a single long Arabic word by its letters', async () => {
    const word = 'عبدالرحمنبنعبداللهالإدريسي';
    const texts = (await drawnTexts(eleven(word))).join('|');
    expect(texts).not.toContain(drawn(word));
    expect(texts).toMatch(/…/);
  });
});

describe('fetchedGlyphs', () => {
  it('needs nothing for Latin and Arabic text, accents and ©', async () => {
    expect(await fetchedGlyphs(GRAPHIC)).toEqual({ text: false, emoji: false });
    expect(await fetchedGlyphs(ARABIC_ELEVEN)).toEqual({ text: false, emoji: false });
    expect(await fetchedGlyphs({ ...GRAPHIC, where: 'Stade Léo-Lagrange ©', substitutes: ['Ðorđe', 'Łukasz'] })).toEqual({
      text: false,
      emoji: false,
    });
  });

  it('finds characters no bundled font has, in a name, the bench or the place', async () => {
    const cjk = { ...GRAPHIC, teams: [{ ...FIVE[0], players: ['山田太郎'] }, FIVE[1]] } as MatchdayGraphicData;
    expect(await fetchedGlyphs(cjk)).toEqual({ text: true, emoji: false });
    expect((await fetchedGlyphs({ ...GRAPHIC, substitutes: ['김민재'] })).text).toBe(true);
    expect((await fetchedGlyphs({ ...GRAPHIC, where: 'मैदान' })).text).toBe(true);
    // A Moroccan letter Cairo lacks.
    expect((await fetchedGlyphs({ ...ARABIC, teams: [{ ...ARABIC.teams[0], players: ['ڭمال'] }, ARABIC.teams[1]] })).text).toBe(true);
  });

  it('finds emoji', async () => {
    expect(await fetchedGlyphs({ ...GRAPHIC, teams: [{ ...FIVE[0], name: 'Team ⚽' }, FIVE[1]] })).toEqual({
      text: false,
      emoji: true,
    });
    expect((await fetchedGlyphs({ ...GRAPHIC, substitutes: ['Noah 🇲🇦'] })).emoji).toBe(true);
  });
});

describe('lineupGraphic', () => {
  it('reads a builder lineup as the graphic, in the page language', () => {
    const lineup = lineupWith(5, 'Sam', 'Leo', { place: 'Pitch 2', time: 'Thursday 19:00' });
    const graphic = lineupGraphic(lineup, { locale: 'en', format: 'story', style: 'paper', layout: 'list' });
    expect(graphic).toMatchObject({
      format: 'story',
      style: 'paper',
      layout: 'list',
      when: { day: 'Thursday', time: '19:00' },
      where: 'Pitch 2',
      formatLabel: '5-a-side',
      labels: { matchday: 'Matchday', organisedOn: 'Organised on SPORTTIMES' },
      dir: 'ltr',
    });
    expect(graphic.teams.map((team) => [team.name, team.kit])).toEqual([
      ['Team Lime', 'lime'],
      ['Team White', 'white'],
    ]);
  });

  it('keeps the team names, and mirrors Arabic', () => {
    const lineup = lineupWith(7, 'يوسف', 'Leo', { teams: ['نادي الخميس', ''] });
    const graphic = lineupGraphic(lineup, { locale: 'ar', format: 'og', style: 'night', layout: 'list' });
    expect(graphic.dir).toBe('rtl');
    expect(graphic.formatLabel).toBe('7 ضد 7');
    expect(graphic.teams.map((team) => team.name)).toEqual(['نادي الخميس', 'فريق الأبيض']);
    expect(lineupGraphic(lineup, { locale: 'fr', format: 'og', style: 'night', layout: 'list' }).formatLabel).toBe(
      '7 contre 7',
    );
  });

  it("draws the lineup's own kits, style and layout", () => {
    const lineup = lineupWith(5, 'Sam', 'Leo', {
      teams: ['', 'Bad Knees'],
      kits: ['red', 'black'],
      style: 'paper',
      layout: 'formation',
    });
    const graphic = lineupGraphic(lineup, { locale: 'fr', format: 'story' });
    expect(graphic.style).toBe('paper');
    expect(graphic.layout).toBe('formation');
    expect(graphic.teams.map((team) => [team.name, team.kit])).toEqual([
      ['Équipe Rouge', 'red'],
      ['Bad Knees', 'black'],
    ]);
  });

  it('passes the bench and its label', () => {
    const lineup = lineupWith(5, 'Sam', 'Leo', { substitutes: ['Karim', 'Zak'] });
    const en = lineupGraphic(lineup, { locale: 'en', format: 'story' });
    expect(en.substitutes).toEqual(['Karim', 'Zak']);
    expect(en.labels.substitutes).toBe('Subs');
    expect(lineupGraphic(lineup, { locale: 'fr', format: 'story' }).labels.substitutes).toBe('Remplaçants');
    expect(lineupGraphic(lineup, { locale: 'ar', format: 'story' }).labels.substitutes).toBe('احتياط');
  });

  it("lets the options' style and layout override the lineup's", () => {
    const lineup = lineupWith(5, 'Sam', 'Leo', { style: 'paper', layout: 'formation' });
    expect(lineupGraphic(lineup, { locale: 'en', format: 'post', style: 'lime', layout: 'list' })).toMatchObject({
      style: 'lime',
      layout: 'list',
    });
    expect(lineupGraphic(lineup, { locale: 'en', format: 'post', style: 'lime' })).toMatchObject({
      style: 'lime',
      layout: 'formation',
    });
  });
});

describe('lineup-image route', () => {
  afterEach(() => vi.restoreAllMocks());

  async function get(query: string) {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    const res = await GET(new Request(`http://localhost/lineup-image?${query}`));
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toBe('image/png');
    return { res, image: new Uint8Array(await res.arrayBuffer()), errors };
  }

  it('draws the link preview by default, cached for good', async () => {
    const lineup = lineupWith(5, 'Sam', 'Leo', { time: 'Thursday 19:00' });
    const { res, image, errors } = await get(`l=${encodeLineup(lineup)}`);
    expect(pngSize(image)).toEqual({ width: 1200, height: 630 });
    expect(res.headers.get('Cache-Control')).toBe('public, max-age=31536000, immutable');
    expect(errors).not.toHaveBeenCalled();
  });

  it('draws the format, style and layout it is asked for', async () => {
    const lineup = encodeLineup(lineupWith(5, 'Sam', 'Leo'));
    const story = await get(`l=${lineup}&f=story&s=lime&y=formation`);
    expect(pngSize(story.image)).toEqual({ width: 1080, height: 1920 });
    expect(cornerColour(story.image)).toBe('#D4FF3A');
    const post = await get(`l=${lineup}&f=post&s=paper`);
    expect(pngSize(post.image)).toEqual({ width: 1080, height: 1350 });
    expect(cornerColour(post.image)).toBe('#F3F1EA');
  });

  it("falls back to the link preview in the link's own style for unknown values", async () => {
    const night = await get(`l=${encodeLineup(lineupWith(5, 'Sam', 'Leo'))}&f=poster&s=neon&y=grid`);
    expect(pngSize(night.image)).toEqual({ width: 1200, height: 630 });
    expect(cornerColour(night.image)).toBe('#0B0B0B');
    const lime = await get(`l=${encodeLineup(lineupWith(5, 'Sam', 'Leo', { style: 'lime' }))}&s=neon`);
    expect(cornerColour(lime.image)).toBe('#D4FF3A');
  });

  it("draws the link's own style when the URL names none, and the URL's when it does", async () => {
    const lineup = encodeLineup(lineupWith(5, 'Sam', 'Leo', { style: 'paper', layout: 'formation', kits: ['red', 'blue'] }));
    const own = await get(`l=${lineup}&f=story`);
    expect(pngSize(own.image)).toEqual({ width: 1080, height: 1920 });
    expect(cornerColour(own.image)).toBe('#F3F1EA');
    expect(own.errors).not.toHaveBeenCalled();
    const asked = await get(`l=${lineup}&f=story&s=lime&y=list`);
    expect(cornerColour(asked.image)).toBe('#D4FF3A');
  });

  it('draws a version 1 link, from before kits and styles, without falling back', async () => {
    const v1 = Buffer.from(
      JSON.stringify([1, 5, 'Bibs', '', 'East Field', 'Thu 19:00', 'Sam', 'Leo', '', '', '', 'Omar', 'Ali', '', '', '']),
    ).toString('base64url');
    const { res, image, errors } = await get(`l=${v1}&f=story`);
    expect(pngSize(image)).toEqual({ width: 1080, height: 1920 });
    expect(cornerColour(image)).toBe('#0B0B0B');
    expect(res.headers.get('Cache-Control')).toBe('public, max-age=31536000, immutable');
    expect(errors).not.toHaveBeenCalled();
  });

  it('draws an Arabic Story without falling back', async () => {
    const lineup = lineupWith(5, 'يوسف', 'عبد الرحمن', {
      teams: ['نادي الخميس', ''],
      place: 'الملعب الشرقي',
      time: 'الخميس 19:00',
    });
    const { res, image, errors } = await get(`l=${encodeLineup(lineup)}&hl=ar&f=story`);
    expect(pngSize(image)).toEqual({ width: 1080, height: 1920 });
    expect(res.headers.get('Cache-Control')).toBe('public, max-age=31536000, immutable');
    expect(errors).not.toHaveBeenCalled();
  });

  it('draws 11 a side with long Arabic names as a Story without falling back', async () => {
    const lineup = lineupWith(11, 'عبد الرحمن بن عبد الله', 'زكرياء الحمداوي', {
      teams: ['نجوم الحي الشرقي المتحدون', 'الفريق ب'],
      place: 'المركب الرياضي محمد الخامس',
      time: 'الأحد 18:30',
    });
    const { res, errors } = await get(`l=${encodeLineup(lineup)}&hl=ar&f=story`);
    expect(res.headers.get('Cache-Control')).toBe('public, max-age=31536000, immutable');
    expect(errors).not.toHaveBeenCalled();
  });

  it('does not fall back for Arabic names on an English page', async () => {
    const { res, errors } = await get(`l=${encodeLineup(lineupWith(5, 'يوسف', 'عبد الرحمن'))}`);
    expect(res.headers.get('Cache-Control')).toBe('public, max-age=31536000, immutable');
    expect(errors).not.toHaveBeenCalled();
  });

  // A link from a later version, or cut short, may draw properly once
  // the site reads it: not cached for good.
  it('draws an empty 5v5 for a broken link, cached for five minutes', async () => {
    const { res, image } = await get('l=not-a-lineup&f=post');
    expect(pngSize(image)).toEqual({ width: 1080, height: 1350 });
    expect(res.headers.get('Cache-Control')).toBe('public, max-age=300');
    const later = Buffer.from(JSON.stringify([3, 5, '', '', '', ''])).toString('base64url');
    expect((await get(`l=${later}`)).res.headers.get('Cache-Control')).toBe('public, max-age=300');
    expect((await get('f=story')).res.headers.get('Cache-Control')).toBe('public, max-age=300');
  });

  const cjk = encodeLineup(lineupWith(5, '山田太郎', 'Leo', { time: 'Thursday 19:00' }));

  it('draws a name the fonts lack, cached for five minutes, when the font fetch fails', async () => {
    const { res, image } = await get(`l=${cjk}&f=story`);
    expect(pngSize(image)).toEqual({ width: 1080, height: 1920 });
    expect(res.headers.get('Cache-Control')).toBe('public, max-age=300');
    expect(fetch).toHaveBeenCalled();
  });

  // Runs `request` on a clock that moves 1 s at a time, until it answers.
  async function onFakeClock<T>(request: () => Promise<T>) {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    let done = false;
    const answer = request().finally(() => (done = true));
    let waited = 0;
    while (!done && waited < 60_000) {
      await vi.advanceTimersByTimeAsync(1000);
      await new Promise((resolve) => setImmediate(resolve));
      waited += 1000;
    }
    return { answer: await answer, waited };
  }

  it('draws the lineup without what the fonts lack when the font fetch hangs', async () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(() => {})));
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { answer: res, waited } = await onFakeClock(() => GET(new Request(`http://localhost/lineup-image?l=${cjk}&f=story`)));
    expect(res.status).toBe(200);
    expect(res.headers.get('Cache-Control')).toBe('public, max-age=300');
    expect(pngSize(new Uint8Array(await res.arrayBuffer()))).toEqual({ width: 1080, height: 1920 });
    expect(waited).toBeGreaterThanOrEqual(3000);
    expect(waited).toBeLessThan(10_000);
    expect(errors).toHaveBeenCalledWith(expect.stringContaining('full lineup failed'), expect.anything());
  });

  it('draws the lineup without its emoji when the emoji fetch hangs', async () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(() => {})));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const lineup = encodeLineup(lineupWith(5, 'Sam', 'Leo', { teams: ['Team 🦁', ''] }));
    const { answer: res } = await onFakeClock(() => GET(new Request(`http://localhost/lineup-image?l=${lineup}&f=post`)));
    expect(res.status).toBe(200);
    expect(res.headers.get('Cache-Control')).toBe('public, max-age=300');
  });

  it('draws an emoji it fetched, cached for five minutes (twemoji may lack a newer one)', async () => {
    vi.stubGlobal('fetch', vi.fn(twemoji));
    const lineup = encodeLineup(lineupWith(5, 'Sam', 'Leo', { teams: ['Team 🐐', ''] }));
    const { res, errors } = await get(`l=${lineup}&f=og`);
    expect(res.headers.get('Cache-Control')).toBe('public, max-age=300');
    expect(errors).not.toHaveBeenCalled();
  });

  // The fonts, from a folder that has only some of them.
  function fontsFrom(files: string[]) {
    const root = mkdtempSync(join(tmpdir(), 'lineup-fonts-'));
    mkdirSync(join(root, 'app/fonts'), { recursive: true });
    for (const file of files) symlinkSync(join(process.cwd(), 'app/fonts', file), join(root, 'app/fonts', file));
    vi.spyOn(process, 'cwd').mockReturnValue(root);
  }

  it('falls back to an empty lineup when a font it needs is missing', async () => {
    const lineup = encodeLineup(lineupWith(5, 'يوسف', 'Leo'));
    fontsFrom(['anton-regular.ttf', 'inter-bold.ttf']);
    const { res, image, errors } = await get(`l=${lineup}&f=story`);
    expect(pngSize(image)).toEqual({ width: 1080, height: 1920 });
    expect(res.headers.get('Cache-Control')).toBe('public, max-age=300');
    expect(errors).toHaveBeenCalled();
  });

  it('answers 503, cached by nobody, when no lineup can be drawn', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    fontsFrom(['anton-regular.ttf', 'inter-bold.ttf']);
    const ar = await GET(new Request(`http://localhost/lineup-image?l=${encodeLineup(lineupWith(5, 'Sam', 'Leo'))}&hl=ar`));
    expect(ar.status).toBe(503);
    expect(ar.headers.get('Cache-Control')).toBe('no-store');
    fontsFrom([]);
    const en = await GET(new Request('http://localhost/lineup-image'));
    expect(en.status).toBe(503);
    expect(en.headers.get('Cache-Control')).toBe('no-store');
  });
});
