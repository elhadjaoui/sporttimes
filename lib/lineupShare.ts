import type { Locale } from '@/lib/i18n/languages';
import type { Lineup } from '@/lib/lineup';
import { resolveTeamName, type GraphicFormat, type KitId } from '@/lib/matchday';
import { BUILDER_PATH } from '@/lib/site';

// What the lineup builder sends out: the link, the image's address and
// the text for the group chat. Pure, so the builder and the tests agree.

// A coloured circle per kit, for the WhatsApp text.
export const KIT_EMOJI: Record<KitId, string> = {
  lime: '🟢',
  white: '⚪',
  red: '🔴',
  blue: '🔵',
  orange: '🟠',
  black: '⚫',
};

// The builder page with the lineup in it (`value` from
// encodeLineupFitted), on `origin` ("https://www.sporttimes.app"), or as
// a path when there is none.
export function lineupLink(value: string, locale: Locale, origin = ''): string {
  return `${origin}${BUILDER_PATH[locale]}?l=${value}`;
}

// The PNG of the lineup (app/lineup-image/route.tsx), in the page's
// language.
export function lineupImagePath(value: string, format: GraphicFormat, locale: Locale): string {
  return `/lineup-image?l=${value}&f=${format}&hl=${locale}`;
}

// WhatsApp draws *text* in bold; a star inside would end it early.
const bold = (text: string) => `*${text.replace(/\*/g, '')}*`;

// The lineup as a message for the group chat:
//   ⚽ *Sunday 18:30 · East Field*
//   🟢 *Team Lime*: Yassine, Salma, Omar, Leo, Nabil
//   ⚪ *Team White*: Amin, Akram, Ali, Sam, Max
//   *Subs*: Karim
//   https://www.sporttimes.app/lineup-builder?l=…
// The first line is the day and time and the place, or the format
// ("5-a-side") when the lineup has neither. Open spots are left out, and
// so is the bench line when nobody is on it. Arabic lists take the Arabic
// comma; French puts a no-break space before each colon
// ("*Équipe Lime* : …").
export function whatsappText(
  lineup: Lineup,
  {
    locale,
    formatLabel,
    substitutes,
    link,
  }: {
    locale: Locale;
    // "{n}-a-side" and "Subs", from the dictionary.
    formatLabel: string;
    substitutes: string;
    link: string;
  }
): string {
  const comma = locale === 'ar' ? '، ' : ', ';
  const colon = locale === 'fr' ? '\u00A0:' : ':';
  const head =
    [lineup.time.trim(), lineup.place.trim()].filter(Boolean).join(' · ') ||
    formatLabel.replace(/\{n\}/g, String(lineup.format));
  const names = (list: readonly string[]) =>
    list
      .map((name) => name.trim())
      .filter(Boolean)
      .join(comma);
  const teams = ([0, 1] as const).map((team) => {
    const kit = lineup.kits[team];
    const name = resolveTeamName(lineup.teams[team], kit, locale);
    const players = names(lineup.players[team]);
    return `${KIT_EMOJI[kit]} ${bold(name)}${colon}${players ? ` ${players}` : ''}`;
  });
  const bench = names(lineup.substitutes);
  return [
    `⚽ ${bold(head)}`,
    ...teams,
    ...(bench ? [`${bold(substitutes)}${colon} ${bench}`] : []),
    link,
  ].join('\n');
}
