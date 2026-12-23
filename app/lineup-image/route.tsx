import { LOCALES, type Locale } from '@/lib/i18n';
import { emptyLineup, type Lineup } from '@/lib/lineup';
import { decodeLineup } from '@/lib/lineupCodec';
import { lineupGraphic, lineupImage } from '@/lib/lineupImage';
import {
  GRAPHIC_FORMATS,
  GRAPHIC_LAYOUTS,
  GRAPHIC_STYLES,
  type GraphicFormat,
  type GraphicLayout,
  type GraphicStyle,
} from '@/lib/matchday';

// What the bundled fonts can draw: Latin-1 and the basic Arabic block.
const UNDRAWABLE = /[^\u0000-ÿ؀-ۿ]/g;

function drawable(lineup: Lineup): Lineup {
  const strip = (text: string) => text.replace(UNDRAWABLE, '').trim();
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

// The builder's lineup as the matchday graphic, a PNG. ?l= is the lineup
// (lib/lineupCodec.ts) with its kits, style and layout, ?hl= the page's
// language (the graphic's words, the default team names, Arabic
// mirrored), ?f= the format: story (1080×1920), post (1080×1350) or og
// (1200×630, the default, for link previews). ?s= (night, paper or lime)
// and ?y= (list or formation) override the link's style and layout when
// present and valid; the link preview always lists. A missing or broken
// ?l= draws an empty 5v5.
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const options: Options = {
    locale: oneOf<Locale>(params.get('hl'), LOCALES) ?? 'en',
    format: oneOf<GraphicFormat>(params.get('f'), GRAPHIC_FORMATS) ?? 'og',
    style: oneOf<GraphicStyle>(params.get('s'), GRAPHIC_STYLES),
    layout: oneOf<GraphicLayout>(params.get('y'), GRAPHIC_LAYOUTS),
  };
  const lineup = decodeLineup(params.get('l')) ?? emptyLineup();
  try {
    // The image is fully decided by its URL.
    return await png(lineup, options, 'public, max-age=31536000, immutable');
  } catch (error) {
    console.error('lineup-image: full lineup failed, drawing it without unsupported characters', error);
    try {
      return await png(drawable(lineup), options, 'public, max-age=300');
    } catch (error) {
      console.error('lineup-image: plain lineup failed, drawing an empty one', error);
      return await png(emptyLineup(), options, 'public, max-age=300');
    }
  }
}
