import { getDictionary, LOCALES, type Locale } from '@/lib/i18n';
import { emptyLineup, type Lineup } from '@/lib/lineup';
import { decodeLineup } from '@/lib/lineupCodec';
import { lineupImage } from '@/lib/lineupImage';

// What the bundled fonts can draw: Latin-1 and the basic Arabic block.
const UNDRAWABLE = /[^\u0000-ÿ؀-ۿ]/g;

function drawable(lineup: Lineup): Lineup {
  const strip = (text: string) => text.replace(UNDRAWABLE, '').trim();
  return {
    ...lineup,
    teams: [strip(lineup.teams[0]), strip(lineup.teams[1])],
    players: [lineup.players[0].map(strip), lineup.players[1].map(strip)],
    place: strip(lineup.place),
    time: strip(lineup.time),
  };
}

// The words drawn on the poster besides the lineup's own.
type Words = Parameters<typeof lineupImage>[1];

// ImageResponse renders while its body streams, after the status and
// headers are sent. So the image is rendered to the end here, and a
// failure still gets an answer.
async function png(lineup: Lineup, words: Words, cache: string) {
  const image = await lineupImage(lineup, words);
  const buffer = await image.arrayBuffer();
  return new Response(buffer, {
    headers: { 'Content-Type': 'image/png', 'Cache-Control': cache },
  });
}

// The builder's lineup as a PNG. ?l= is the lineup (lib/lineupCodec.ts),
// ?hl= the page's language, for the poster's title and the default team
// names. A missing or broken ?l= draws an empty 5v5.
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const hl = params.get('hl');
  const locale: Locale = LOCALES.includes(hl as Locale) ? (hl as Locale) : 'en';
  const t = getDictionary(locale).builder;
  const lineup = decodeLineup(params.get('l')) ?? emptyLineup();
  const words = (l: Lineup): Words => ({
    teams: [l.teams[0] || t.teamA, l.teams[1] || t.teamB],
    title: t.posterTitle,
    vs: t.vs,
  });
  try {
    // The image is fully decided by its URL.
    return await png(lineup, words(lineup), 'public, max-age=31536000, immutable');
  } catch (error) {
    console.error('lineup-image: full lineup failed, drawing it without unsupported characters', error);
    try {
      const plain = drawable(lineup);
      return await png(plain, words(plain), 'public, max-age=300');
    } catch (error) {
      console.error('lineup-image: plain lineup failed, drawing an empty one', error);
      const empty = emptyLineup();
      return await png(empty, words(empty), 'public, max-age=300');
    }
  }
}
