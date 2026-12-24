import type { Locale } from '@/lib/i18n/languages';
import type { Lineup } from '@/lib/lineup';
import {
  resolveTeamName,
  splitWhen,
  type GraphicFormat,
  type GraphicLayout,
  type GraphicStyle,
  type MatchdayGraphicData,
} from '@/lib/matchday';

// The graphic's own words, from the builder dictionary (builder.graphic):
// the top label, the footer line, the format ({n} is the players per
// team) and the bench line's label.
export type GraphicWords = {
  matchday: string;
  organisedOn: string;
  formatLabel: string;
  substitutes: string;
};

export type LineupGraphicOptions = {
  locale: Locale;
  format: GraphicFormat;
  // Override the lineup's own style and layout (the image URL's ?s= and ?y=).
  style?: GraphicStyle;
  layout?: GraphicLayout;
};

// A builder lineup (lib/lineupCodec.ts) as the graphic's data, in the
// page's language: the place, the one "when" text split into its day and
// time, the format's label, the bench, and the lineup's kits, style and
// layout (a version 1 link decodes to lime and white, Night, the list). A
// `style` or `layout` in the options wins over the lineup's. Team names
// left empty take their kit's name ("Team Lime").
//
// Pure and free of server code, so the builder's live preview
// (components/builder) and the PNG renderer (lib/lineupImage.tsx, which
// passes the dictionary's words itself) draw the same data.
export function lineupGraphicData(
  lineup: Lineup,
  { locale, format, style = lineup.style, layout = lineup.layout }: LineupGraphicOptions,
  words: GraphicWords,
): MatchdayGraphicData {
  const kits = lineup.kits;
  return {
    format,
    style,
    layout,
    when: splitWhen(lineup.time),
    where: lineup.place,
    formatLabel: words.formatLabel.replace(/\{n\}/g, String(lineup.format)),
    teams: [
      { name: resolveTeamName(lineup.teams[0], kits[0], locale), kit: kits[0], players: lineup.players[0] },
      { name: resolveTeamName(lineup.teams[1], kits[1], locale), kit: kits[1], players: lineup.players[1] },
    ],
    substitutes: lineup.substitutes,
    labels: { matchday: words.matchday, organisedOn: words.organisedOn, substitutes: words.substitutes },
    dir: locale === 'ar' ? 'rtl' : 'ltr',
  };
}
