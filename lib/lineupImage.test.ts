import { inflateSync } from 'node:zlib';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { emptyLineup, type Format, type Lineup } from '@/lib/lineup';
import { encodeLineup } from '@/lib/lineupCodec';
import { lineupGraphic, lineupImage } from '@/lib/lineupImage';
import { defaultTeamName, type MatchdayGraphicData } from '@/lib/matchday';
import { GET } from '@/app/lineup-image/route';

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

// Names at NAME_MAX (20 characters), with a long place and team names.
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
  labels: { matchday: 'يوم المباراة', organisedOn: 'نُظّمت على SPORTTIMES' },
  teams: [
    { name: 'نادي الخميس', kit: 'lime', players: ['ياسين', 'أمين', 'نبيل', 'سلمى', 'أكرم'] },
    { name: defaultTeamName('red', 'ar'), kit: 'red', players: ['علي', 'عمر', 'سامي', 'إلياس', 'مهدي'] },
  ],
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
    await png({ ...ARABIC, teams: [{ ...ARABIC.teams[0], players: ['ڭمال'] }, ARABIC.teams[1]] });
  });

  it('draws an emoji in a team name', { timeout: 30000 }, async () => {
    await png({ ...GRAPHIC, teams: [{ ...FIVE[0], name: 'Team ⚽' }, FIVE[1]] });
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

  it('draws an empty 5v5 for a broken link', async () => {
    const { res, image } = await get('l=not-a-lineup&f=post');
    expect(pngSize(image)).toEqual({ width: 1080, height: 1350 });
    expect(res.headers.get('Cache-Control')).toBe('public, max-age=31536000, immutable');
  });
});
