import { LOCALES, type Locale } from '@/lib/i18n';
import { emptyLineup, type Lineup } from '@/lib/lineup';
import { decodeLineup } from '@/lib/lineupCodec';
import { fetchedGlyphs, lineupGraphic, lineupImage, withoutFetchedGlyphs } from '@/lib/lineupImage';
import {
  GRAPHIC_FORMATS,
  GRAPHIC_LAYOUTS,
  GRAPHIC_STYLES,
  type GraphicFormat,
  type GraphicLayout,
  type GraphicStyle,
} from '@/lib/matchday';

// An image fully decided by its URL is cached for good. Anything less
// sure (a fallback, a link that didn't decode, a render that fetched a
// font or an emoji, which may have failed and drawn boxes) is cached for
// five minutes, so a better one replaces it soon.
const FOR_GOOD = 'public, max-age=31536000, immutable';
const FOR_NOW = 'public, max-age=300';

// How long a render that fetches fonts or emoji may take before the
// lineup is drawn without them.
const FETCH_TIMEOUT_MS = 3000;

// The lineup without the characters the bundled fonts lack (and emoji),
// so it draws without fetching anything.
async function drawable(lineup: Lineup): Promise<Lineup> {
  const without = await withoutFetchedGlyphs();
  const strip = (text: string) => without(text).trim();
  return {
    ...lineup,
    teams: [strip(lineup.teams[0]), strip(lineup.teams[1])],
    players: [lineup.players[0].map(strip), lineup.players[1].map(strip)],
    substitutes: lineup.substitutes.map(strip).filter(Boolean),
    place: strip(lineup.place),
    time: strip(lineup.time),
  };
}

// A parameter that is one of a list's values, or undefined when it is
// missing or anything else.
function oneOf<T extends string>(value: string | null, values: readonly T[]): T | undefined {
  return values.includes(value as T) ? (value as T) : undefined;
}

type Options = Parameters<typeof lineupGraphic>[1];

// ImageResponse renders while its body streams, after the status and
// headers are sent. So the image is rendered to the end here, and a
// failure still gets an answer.
async function png(lineup: Lineup, options: Options, cache: string) {
  const image = await lineupImage(lineupGraphic(lineup, options));
  const buffer = await image.arrayBuffer();
  return new Response(buffer, {
    headers: { 'Content-Type': 'image/png', 'Cache-Control': cache },
  });
}

// `work`, or a rejection once `ms` have passed. The work itself goes on
// (a render can't be stopped); its outcome is then ignored.
function within<T>(work: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`timed out after ${ms} ms`)), ms);
  });
  work.catch(() => {});
  return Promise.race([work, timeout]).finally(() => clearTimeout(timer));
}

// The lineup as its link draws it. A character none of the bundled fonts
// has (Chinese, say) or an emoji makes the renderer fetch a font or an
// image: that render gets FETCH_TIMEOUT_MS, and isn't cached for good.
async function full(lineup: Lineup, options: Options, decoded: boolean) {
  const needs = await fetchedGlyphs(lineupGraphic(lineup, options));
  const fetches = needs.text || needs.emoji;
  const render = png(lineup, options, decoded && !fetches ? FOR_GOOD : FOR_NOW);
  return fetches ? within(render, FETCH_TIMEOUT_MS) : render;
}

// The builder's lineup as the matchday graphic, a PNG. ?l= is the lineup
// (lib/lineupCodec.ts) with its kits, style and layout, ?hl= the page's
// language (the graphic's words, the default team names, Arabic
// mirrored), ?f= the format: story (1080×1920), post (1080×1350) or og
// (1200×630, the default, for link previews). ?s= (night, paper or lime)
// and ?y= (list or formation) override the link's style and layout when
// present and valid; the link preview always lists. A missing or broken
// ?l= (or one from a later version) draws an empty 5v5.
//
// Three tries, each cached for five minutes when it isn't the first: the
// lineup; the lineup without what the fonts lack; an empty lineup. When
// not even that draws (a font file can't be read), a 503 that nothing
// caches.
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const options: Options = {
    locale: oneOf<Locale>(params.get('hl'), LOCALES) ?? 'en',
    format: oneOf<GraphicFormat>(params.get('f'), GRAPHIC_FORMATS) ?? 'og',
    style: oneOf<GraphicStyle>(params.get('s'), GRAPHIC_STYLES),
    layout: oneOf<GraphicLayout>(params.get('y'), GRAPHIC_LAYOUTS),
  };
  const decoded = decodeLineup(params.get('l'));
  const lineup = decoded ?? emptyLineup();
  try {
    return await full(lineup, options, decoded !== null);
  } catch (error) {
    console.error('lineup-image: full lineup failed, drawing it without unsupported characters', error);
  }
  try {
    return await png(await drawable(lineup), options, FOR_NOW);
  } catch (error) {
    console.error('lineup-image: plain lineup failed, drawing an empty one', error);
  }
  try {
    return await png(emptyLineup(), options, FOR_NOW);
  } catch (error) {
    console.error('lineup-image: no lineup could be drawn', error);
    return new Response('The lineup image is unavailable right now.', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  }
}
