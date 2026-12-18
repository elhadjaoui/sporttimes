import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 };

// The 1200x630 link preview: wordmark, a two-line tagline (the second in
// lime) and the lineup screenshot in a phone. Longer taglines, like article
// headings, take a smaller font size and a text width that leaves the
// phone room.

// The phone, in px: the same look as components/ui/PhoneMockup, which
// this renderer can't use (no container units). The 874 × 1600
// screenshot fits the screen's height below the status bar and loses
// a little off each side.
const PHONE = { width: 268, height: 581, bezel: 8, statusBar: 35 };
const SCREEN_WIDTH = PHONE.width - 2 * PHONE.bezel;
const CONTENT_HEIGHT = PHONE.height - 2 * PHONE.bezel - PHONE.statusBar;
const SHOT_WIDTH = Math.round((CONTENT_HEIGHT * 874) / 1600);

// Arabic images draw in Cairo at 900, the one Arabic font the renderer
// both reads and joins correctly (it crashes on Noto Kufi and Noto Sans
// Arabic, and reads TTF, not WOFF2). It lays a line's words out left to
// right, so each word gets its own span in a row that runs right to left.
// It also sizes a word letter by letter in their wider, unjoined shapes
// while drawing it joined, which left a gap of a different width after
// every word. So the words reach it already joined and in drawing order:
// each letter swapped for its presentation form (alone, final, initial or
// medial), the letters right to left, punctuation and quote marks on the
// side where they belong. Harakat are dropped: the renderer can't set a
// mark on its letter (the shadda drifted), and headings read fine
// without them.

// How each Arabic letter from U+0621 to U+064A joins: U to neither side,
// R only to the letter before it, D to both; '-' has no forms. The forms
// sit in U+FE80–U+FEFC in that order, one for U, alone and final for R,
// alone, final, initial and medial for D, so counting finds a letter's
// first. Cairo has all but the lone forms, so a lone letter stays itself,
// as does any Arabic letter missing from this table.
const JOINING = 'URRRRDRDRDDDDDRRRRDDDDDDDD------DDDDDDDRRD';
const LETTERS = new Map<string, { joins: string; forms: number }>();
for (let i = 0, forms = 0xfe80; i < JOINING.length; i++) {
  const joins = JOINING[i];
  if (joins === '-') continue;
  LETTERS.set(String.fromCharCode(0x621 + i), { joins, forms });
  forms += joins === 'U' ? 1 : joins === 'R' ? 2 : 4;
}
// Lam then alef is one letter, the ligature, alone or final.
const LAM_ALEF: Record<string, number> = {
  'آ': 0xfef5,
  'أ': 0xfef7,
  'إ': 0xfef9,
  'ا': 0xfefb,
};
const HARAKAT = /[\u064B-\u065F\u0670]/g;
// A run of Latin letters and digits (with any dots or slashes between
// them) keeps its own order; everything else is turned around character
// by character, and paired marks like « » swap.
const LATIN = '0-9A-Za-z\\u00C0-\\u024F';
const DRAWN_PIECE = new RegExp(
  `[${LATIN}]+(?:[^${LATIN}\\p{Script=Arabic}]+[${LATIN}]+)*|.`,
  'gu'
);
const MIRRORED = '()[]{}«»‹›';
// What the renderer itself turns around: it reverses runs of these
// characters (the lone letters, ، ؛ ؟), so they go to it in reading order.
const RENDERER_RTL = /[\u0600-\u065F\u066A-\u06D2\u06FA-\u06FF]+/g;

function rtlWords(text: string): string[] {
  return text.replace(HARAKAT, '').split(/\s+/).filter(Boolean).map(drawnWord);
}

// One word as the renderer should draw it, left to right.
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
  const joined = letters.map(({ text, joins, forms }, i) => {
    if (!joins || !forms) return text;
    const before = joins !== 'U' && letters[i - 1]?.joins === 'D';
    const after = joins === 'D' && /[RD]/.test(letters[i + 1]?.joins ?? '-');
    const form = before ? (after ? 3 : 1) : after ? 2 : 0;
    return form ? String.fromCharCode(forms + form) : text;
  });
  return (joined.join('').match(DRAWN_PIECE) ?? [])
    .map((piece) => {
      const i = MIRRORED.indexOf(piece);
      return i < 0 ? piece : MIRRORED[i ^ 1];
    })
    .reverse()
    .join('')
    .replace(RENDERER_RTL, (run) => [...run].reverse().join(''));
}

export async function shareImage(
  tagline: readonly [string, string],
  {
    fontSize = 76,
    textWidth,
    rtl = false,
  }: { fontSize?: number; textWidth?: number; rtl?: boolean } = {}
) {
  const screenshot = await readFile(
    join(process.cwd(), 'public/screens/lineup.jpeg')
  );
  const screenshotSrc = `data:image/jpeg;base64,${screenshot.toString('base64')}`;
  const fonts = rtl
    ? [
        {
          name: 'Cairo',
          data: await readFile(join(process.cwd(), 'app/fonts/cairo-black.ttf')),
          weight: 900 as const,
          style: 'normal' as const,
        },
      ]
    : undefined;
  // One tagline line: a plain span, or for Arabic a right-to-left row of words.
  const line = (text: string, color?: string) =>
    rtl ? (
      <div
        style={{
          display: 'flex',
          flexDirection: 'row-reverse',
          flexWrap: 'wrap',
          columnGap: '0.22em', // Cairo's space
          ...(color && { color }),
        }}
      >
        {rtlWords(text).map((word, i) => (
          <span key={i}>{word}</span>
        ))}
      </div>
    ) : (
      <span style={color ? { color } : undefined}>{text}</span>
    );

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          justifyContent: 'space-between',
          padding: '0 96px',
          background: '#050505',
          color: '#F5F5F0',
          overflow: 'hidden',
          ...(rtl && { flexDirection: 'row-reverse' as const, fontFamily: 'Cairo' }),
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            height: '100%',
            ...(textWidth && { width: textWidth }),
            ...(rtl && { alignItems: 'flex-end' as const }),
          }}
        >
          <div style={{ fontSize: 26, letterSpacing: 8, color: '#D4FF3A' }}>
            SPORTTIMES
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              marginTop: 28,
              fontSize,
              // The renderer scales lineHeight by the font's own height
              // over 1.2, and Cairo's is tall: 0.9 sets Arabic lines 1.4em
              // apart.
              lineHeight: rtl ? 0.9 : 1.08,
              letterSpacing: rtl ? 0 : -2,
              ...(rtl && { alignItems: 'flex-end' as const }),
            }}
          >
            {line(tagline[0])}
            {line(tagline[1], '#D4FF3A')}
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            alignSelf: 'center',
            width: PHONE.width,
            height: PHONE.height,
            padding: PHONE.bezel,
            borderRadius: 40,
            background: 'linear-gradient(160deg, #2a2b2c 0%, #121313 45%, #1c1d1e 100%)',
            boxShadow: '0 0 0 1px rgba(245, 245, 240, 0.12)',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              position: 'relative',
              width: SCREEN_WIDTH,
              height: PHONE.height - 2 * PHONE.bezel,
              borderRadius: 32,
              overflow: 'hidden',
              background: '#000',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                height: PHONE.statusBar,
                paddingLeft: 26,
                fontSize: 12,
                color: '#fff',
              }}
            >
              9:41
            </div>
            {/* Dynamic island */}
            <div
              style={{
                position: 'absolute',
                top: 8,
                left: (SCREEN_WIDTH - 76) / 2,
                width: 76,
                height: 22,
                borderRadius: 11,
                background: '#000',
                boxShadow: '0 0 0 1px rgba(255, 255, 255, 0.08)',
              }}
            />
            <div style={{ display: 'flex', height: CONTENT_HEIGHT, overflow: 'hidden' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={screenshotSrc}
                alt=""
                width={SHOT_WIDTH}
                height={CONTENT_HEIGHT}
                style={{ marginLeft: -(SHOT_WIDTH - SCREEN_WIDTH) / 2 }}
              />
            </div>
          </div>
        </div>
      </div>
    ),
    { ...SHARE_IMAGE_SIZE, ...(fonts && { fonts }) }
  );
}
