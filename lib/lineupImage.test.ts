import { describe, expect, it } from 'vitest';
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

async function renders(lineup: Lineup, teams: [string, string] = ['Team A', 'Team B']) {
  const res = await lineupImage(lineup, { teams });
  const buffer = await res.arrayBuffer();
  expect(buffer.byteLength).toBeGreaterThan(1000);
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

describe('lineup-image route', () => {
  it('does not fall back for Arabic names', async () => {
    const lineup = lineupWith(5, 'يوسف', 'عبد الرحمن');
    const url = `http://localhost/lineup-image?l=${encodeLineup(lineup)}`;
    const res = await GET(new Request(url));
    expect(res.status).toBe(200);
    expect(res.headers.get('Cache-Control')).toContain('max-age=31536000');
  });
});
