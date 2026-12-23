// Arabic for the share-image renderer (satori, bundled in next/og).
//
// The renderer can join Arabic letters, but it sizes a word letter by
// letter in their wider, unjoined shapes and then draws it joined, which
// leaves a gap of a different width after every word. It also lays a
// line's words out left to right. So lib/shareImage.tsx sets the words in
// a right-to-left row itself, and hands the renderer each word already
// joined and in drawing order:
//   - every letter becomes its presentation form (alone, final, initial
//     or medial), so the renderer measures what it draws;
//   - the word is written right to left, with runs of Latin letters and
//     digits kept in their own order, and punctuation and quote marks on
//     the side where a browser would put them;
//   - harakat are dropped: the renderer can't set a mark on its letter
//     (the shadda drifted), and headings read fine without them.
//
// Font coverage: this assumes Cairo (app/fonts/cairo-black.ttf). It maps
// every final, initial and medial form in U+FE80–U+FEFC and the lam-alef
// ligatures, but no lone (isolated) form, so a lone letter stays its own
// code point. A character the font lacks makes the renderer fetch a
// fallback font from Google Fonts, and its Arabic fallbacks crash it.
// Cairo lacks ڭ (U+06AD), for one.

// How each character from U+0621 to U+064A joins: U to neither side, R
// only to the one before it, D to both, C (the tatweel) to both without
// changing shape; '-' joins nothing. In U+FE80–U+FEFC the forms follow
// one another in this order, one for U, alone and final for R, alone,
// final, initial and medial for D, so counting finds a letter's first.
// ى counts as R: the block has only its alone and final forms. A letter
// missing from this table (ڤ, پ…) is drawn alone.
const JOINING = 'URRRRDRDRDDDDDRRRRDDDDDDDD-----CDDDDDDDRRD';
const FORM_COUNT: Record<string, number> = { U: 1, R: 2, D: 4 };
const LETTERS = new Map<string, { joins: string; forms: number }>();
for (let i = 0, next = 0xfe80; i < JOINING.length; i++) {
  const joins = JOINING[i];
  const count = FORM_COUNT[joins] ?? 0;
  if (joins !== '-') {
    LETTERS.set(String.fromCharCode(0x621 + i), { joins, forms: count && next });
  }
  next += count;
}
// Lam then alef is one letter, the ligature: alone, or final after a
// letter that joins it.
const LAM_ALEF: Record<string, number> = {
  'آ': 0xfef5,
  'أ': 0xfef7,
  'إ': 0xfef9,
  'ا': 0xfefb,
};
const HARAKAT = /[\u064B-\u065F\u0670]/g;

// The pieces that keep their own order when the word turns around, as
// in a browser: a run of Latin letters and digits (Western, Persian or
// Arabic-Indic), together with any non-Arabic characters between two
// such runs (5-a-side, 3:2, sporttimes.app/ar/blog), and any % ‰ ° $ €
// and the like touching a Western or Persian digit (10%, $5). Every
// other character is a piece of its own, and paired marks like « »
// swap. As in a browser, a + or - at either end of a number, or a %
// after Arabic-Indic digits (١٠٪), stays on the Arabic side.
const WESTERN_DIGITS = '0-9\\u06F0-\\u06F9';
const KEEPS_ORDER = `A-Za-z\\u00C0-\\u024F\\u0660-\\u0669${WESTERN_DIGITS}`;
const NUMBER_SIGNS = '#$%\\u00A2-\\u00A5\\u00B0\\u00B1\\u2030\\u2031\\u20A0-\\u20CF';
const PIECE = new RegExp(
  `(?:[${NUMBER_SIGNS}]+(?=[${WESTERN_DIGITS}]))?` +
    `[${KEEPS_ORDER}]+(?:[^${KEEPS_ORDER}\\p{Script=Arabic}]+[${KEEPS_ORDER}]+)*` +
    `(?:(?<=[${WESTERN_DIGITS}])[${NUMBER_SIGNS}]+)?|.`,
  'gu'
);
const MIRRORED = '()[]{}«»‹›';

// What the renderer itself treats as Arabic (the lone letters, the
// tatweel, ، ؛ ؟). Two or more of these side by side in one text node,
// it turns around and joins again, by its own rules: a lone letter
// before ؟ or ء came out joined, narrower than measured. So a word is
// cut between any two of them, and each cut is its own text node.
// Each of them also gets a node of its own: once a node mixes one of
// these base letters (a final ن, say) with presentation forms, the
// renderer drops the dots of the composite letters, here and in every
// text drawn after it.
const RENDERER_ARABIC = '\\u0600-\\u065F\\u066A-\\u06D2\\u06D6-\\u06ED\\u06FA-\\u06FF';
const CUT = new RegExp(`(?<=[${RENDERER_ARABIC}])(?=[${RENDERER_ARABIC}])`, 'u');
const BASE_LETTER = new RegExp(`([${RENDERER_ARABIC}])`, 'u');

/**
 * A line of Arabic as the share-image renderer should draw it: its
 * words in reading order, each word the text nodes to set side by side,
 * with no gap, from left to right.
 */
export function drawnArabicWords(text: string): string[][] {
  // NFC first: a decomposed hamza (letter + U+0654) would otherwise lose
  // its mark to HARAKAT, and a decomposed lam-alef would not ligate.
  return text
    .normalize('NFC')
    .replace(HARAKAT, '')
    .split(/\s+/)
    .filter(Boolean)
    .map((word) =>
      drawnWord(word)
        .split(CUT)
        .flatMap((node) => node.split(BASE_LETTER).filter(Boolean))
    );
}

// One word, joined and written in the order it is drawn, left to right.
function drawnWord(word: string): string {
  const chars = [...word];
  const letters: { text: string; joins?: string; forms?: number }[] = [];
  for (let i = 0; i < chars.length; i++) {
    const lamAlef = chars[i] === 'ل' ? LAM_ALEF[chars[i + 1]] : undefined;
    if (lamAlef) {
      letters.push({ text: String.fromCharCode(lamAlef), joins: 'R', forms: lamAlef });
      i++;
    } else {
      letters.push({ text: chars[i], ...LETTERS.get(chars[i]) });
    }
  }
  const joinsOf = (i: number) => letters[i]?.joins ?? '-';
  const joined = letters.map(({ text, joins = '-', forms }, i) => {
    const before = 'RDC'.includes(joins) && 'DC'.includes(joinsOf(i - 1));
    const after = 'DC'.includes(joins) && 'RDC'.includes(joinsOf(i + 1));
    const form = before ? (after ? 3 : 1) : after ? 2 : 0;
    return form && forms ? String.fromCharCode(forms + form) : text;
  });
  return (joined.join('').match(PIECE) ?? [])
    .map((piece) => {
      const i = MIRRORED.indexOf(piece);
      return i < 0 ? piece : MIRRORED[i ^ 1];
    })
    .reverse()
    .join('');
}
