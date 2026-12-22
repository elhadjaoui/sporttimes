import { getDictionary, LOCALES, type Locale } from '@/lib/i18n';
import { emptyLineup } from '@/lib/lineup';
import { decodeLineup } from '@/lib/lineupCodec';
import { lineupImage } from '@/lib/lineupImage';

// The builder's lineup as a PNG. ?l= is the lineup (lib/lineupCodec.ts),
// ?hl= the page's language, for the default team names. A missing or
// broken ?l= draws an empty 5v5.
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const hl = params.get('hl');
  const locale: Locale = LOCALES.includes(hl as Locale) ? (hl as Locale) : 'en';
  const t = getDictionary(locale).builder;
  const lineup = decodeLineup(params.get('l')) ?? emptyLineup();
  return lineupImage(lineup, {
    teams: [lineup.teams[0] || t.teamA, lineup.teams[1] || t.teamB],
  });
}
