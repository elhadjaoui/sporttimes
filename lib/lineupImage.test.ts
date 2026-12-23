import { describe, expect, it } from 'vitest';
import { getDictionary, type Locale } from '@/lib/i18n';
import { emptyLineup, type Format, type Lineup } from '@/lib/lineup';
import { encodeLineup } from '@/lib/lineupCodec';
import { lineupImage } from '@/lib/lineupImage';
import { GET } from '@/app/lineup-image/route';

function lineupWith(format: Format, a: string, b: string, extra: Partial<Lineup> = {}): Lineup {
  const l = emptyLineup(format);
  return {
    ...l,
    players: [l.players[0].map(() => a), l.players[1].map(() => b)],
    ...extra,
  };
}

// The poster's title and vs, in the builder page's language.
function posterWords(locale: Locale) {
  const t = getDictionary(locale).builder;
  return { title: t.posterTitle, vs: t.vs };
}

async function renders(
  lineup: Lineup,
  teams: [string, string] = ['Team A', 'Team B'],
  locale: Locale = 'en'
) {
  const res = await lineupImage(lineup, { teams, ...posterWords(locale) });
  const buffer = await res.arrayBuffer();
  expect(buffer.byteLength).toBeGreaterThan(1000);
  return new Uint8Array(buffer);
}

// A PNG's width and height, from its header.
function pngSize(png: Uint8Array) {
  expect([...png.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
  const header = new DataView(png.buffer, png.byteOffset + 16, 8);
  return { width: header.getUint32(0), height: header.getUint32(4) };
}

describe('lineupImage', () => {
  it('draws Latin 5v5 names', async () => {
    await renders(lineupWith(5, 'Sam', 'Leo'));
  });

  it('draws Latin 11v11 with 20-character names', async () => {
    await renders(lineupWith(11, 'A'.repeat(20), 'WWWWWWWWWWWWWWWWWWWW'));
  });

  it('draws Arabic names in 5v5', async () => {
    await renders(lineupWith(5, 'يوسف', 'عبد الرحمن'));
  });

  it('draws a name with ڭ', async () => {
    await renders(lineupWith(5, 'ڭمال', 'Leo'));
  });

  it('draws an emoji in a team name', { timeout: 30000 }, async () => {
    await renders(lineupWith(5, 'Sam', 'Leo'), ['Team ⚽', 'Team B']);
  });
});

describe('the matchday poster', () => {
  it('draws an English lineup as a 1200 × 630 PNG', async () => {
    const lineup = lineupWith(5, 'Sam', 'Leo', { place: 'Pitch 2', time: 'Thursday 19:00' });
    const png = await renders(lineup, ['Thursday FC', 'Bad Knees United'], 'en');
    expect(pngSize(png)).toEqual({ width: 1200, height: 630 });
  });

  it('draws an Arabic lineup, title and all, as a 1200 × 630 PNG', async () => {
    const lineup = lineupWith(5, 'يوسف', 'عبد الرحمن', { place: 'الملعب 2', time: 'الخميس 19:00' });
    const png = await renders(lineup, ['نادي الخميس', 'الركب المتعبة'], 'ar');
    expect(pngSize(png)).toEqual({ width: 1200, height: 630 });
  });
});

describe('lineup-image route', () => {
  it('does not fall back for Arabic names', async () => {
    const lineup = lineupWith(5, 'يوسف', 'عبد الرحمن');
    const url = `http://localhost/lineup-image?l=${encodeLineup(lineup)}`;
    const res = await GET(new Request(url));
    expect(res.status).toBe(200);
    expect(res.headers.get('Cache-Control')).toContain('max-age=31536000');
  });

  it('does not fall back for the Arabic poster', async () => {
    const lineup = lineupWith(5, 'يوسف', 'Leo', { teams: ['نادي الخميس', ''] });
    const url = `http://localhost/lineup-image?l=${encodeLineup(lineup)}&hl=ar`;
    const res = await GET(new Request(url));
    expect(res.status).toBe(200);
    expect(res.headers.get('Cache-Control')).toContain('max-age=31536000');
  });
});
