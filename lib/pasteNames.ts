import { FORMATS, NAME_MAX, SUBSTITUTES_MAX, type Format } from '@/lib/lineup';
import { clean } from '@/lib/lineupCodec';

// The lineup builder's first step: the names pasted from the group chat
// (or typed, one per line) as the players of a lineup. Pure, and run in the
// browser: no lookbehind or named groups in these expressions, since Safari
// before 16.4 throws on a lookbehind when the module loads.
//
// What it reads:
// - One name per line, or several split by commas (, ،) and semicolons (; ؛).
// - List markers go: "1.", "1)", "1-", "1 ", "#1", "(1)", "١.", "-", "•",
//   "*", "@" (a mention).
// - Emojis go (pictographs, skin tones, flags, keycaps, joined sequences),
//   and so do the ticks ✓ ✔ ☑ ✅ √.
// - "+1" notes go and the name stays: "+1", "+ 1", "(+1)", "+2".
// - Sign-up markers before or after a name go: in, yes, ok, okay, présent(e),
//   dispo, partant(e), oui, and in Arabic حاضر, موجود, نعم, معاك. Only as
//   their own word ("Yassine in", "Yassine (in)", "IN: Yassine"); Martin,
//   Ingrid or Okan keep their letters.
// - Lines copied or exported from WhatsApp ("[12/05, 18:31] Name: text",
//   "12/05/2026, 18:31 - Name: text"): the text is read, not the sender,
//   except when the text is only a sign-up ("in", "✅", "+1", "👍"): then
//   the sender is the name. Export lines without a sender (the encryption
//   notice, "X joined") are skipped.
// - The chat's first line (the first with a letter in it) goes when it ends
//   with a question mark (? or ؟), or gives a time or a date ("Sunday 18:30
//   ⚽", "Foot dimanche 20h"). Later lines go when they end with a question
//   mark.
// - Lines with fewer than two letters (numbers, times, punctuation, emoji
//   only, one-letter junk) and times like 18h30 or 8pm go, and so do links,
//   WhatsApp's placeholders ("<Media omitted>") and sentences (more than
//   five words, or over PIECE_MAX characters before cleaning).
// - Each name is composed (NFC), trimmed, its inner spaces collapsed, cleaned
//   as a link cleans it (lib/lineupCodec.ts clean(): no control or bidi
//   characters) and cut at NAME_MAX characters, never inside an emoji pair.
//   Arabic diacritics and tatweel stay.
// - Duplicates go, case-insensitively; the first spelling stays.
// - At most two teams of 11 and SUBSTITUTES_MAX substitutes are kept.

export type PastedNames = {
  // Every name found, in the order pasted: the players, then the bench.
  names: string[];
  // The format the head count suggests (formatForCount).
  format: Format;
  // The first two teams' worth of names (2 × format), who play. Fewer than
  // 10 names leave open spots in a 5-a-side.
  players: string[];
  // The names beyond two full teams, in the order pasted.
  substitutes: string[];
};

// The format for a head count: the biggest whose two teams everyone could
// fill, at least two players a side. 10 → 5, 12 → 6, 14 → 7, 22 → 11; 13
// plays 6-a-side with one substitute; fewer than 10 play 5-a-side with open
// spots.
export function formatForCount(count: number): Format {
  return [...FORMATS].reverse().find((format) => 2 * format <= count) ?? FORMATS[0];
}

const NAMES_MAX = 2 * FORMATS[FORMATS.length - 1] + SUBSTITUTES_MAX;

// Longer than this, a piece is a sentence: skipped before any expression
// runs over it, so a huge paste stays quick.
const PIECE_MAX = 120;
const WORDS_MAX = 5;

const LINES = /\r\n|[\n\r\u0085\u2028\u2029]/;
const SEPARATORS = /[,،;؛]/;

// Marks a chat or an export leaves in the text: zero-width space, the
// direction marks, the byte-order mark, the soft hyphen, and the bidi
// embeddings and isolates WhatsApp wraps mentions in.
const INVISIBLE = /[\u00AD\u061C\u200B\u200E\u200F\uFEFF\u202A-\u202E\u2066-\u2069]/g;

// The pieces emoji sequences are made of besides the pictographs: skin
// tones, variation selectors, the zero-width joiner, the keycap ring, flag
// letters and tag letters. Then the ticks that aren't emoji.
const EMOJI_PARTS =
  '\\u{1F3FB}-\\u{1F3FF}\\uFE0E\\uFE0F\\u200D\\u20E3\\u{1F1E6}-\\u{1F1FF}\\u{E0020}-\\u{E007F}\\u2713\\u2717\\u2718\\u221A';

// Built at load time so a browser without the Extended_Pictographic
// property (it came after the other Unicode properties) falls back to the
// emoji blocks instead of failing to load the builder.
function emojiPattern(): RegExp {
  try {
    return new RegExp(`[\\p{Extended_Pictographic}${EMOJI_PARTS}]`, 'gu');
  } catch {
    return new RegExp(
      `[\\u{1F000}-\\u{1FAFF}\\u2300-\\u23FF\\u2600-\\u27BF\\u2B00-\\u2BFF${EMOJI_PARTS}]`,
      'gu',
    );
  }
}
const EMOJI = emojiPattern();

const DIGIT = '[0-9\\u0660-\\u0669\\u06F0-\\u06F9]';

// "1.", "1)", "1-", "1 - ", "01.", "#1", "# 1", "(1)", "١.", "1 ".
const LIST_NUMBER = new RegExp(
  `^(?:[#№]\\s*${DIGIT}{1,3}|\\(${DIGIT}{1,3}\\)|${DIGIT}{1,3}\\s*[.)\\]:\\-–—]|${DIGIT}{1,3}(?=\\s))\\s*`,
  'u',
);

// What can be left around a name: bullets, dashes, a mention's @, a
// colon, a full stop.
const EDGE_START = /^[\s\-–—•*·●▪◦‣⁃>~@+:;,.!|/\\]+/u;
const EDGE_END = /[\s\-–—•*·:;,.!|/\\]+$/u;

// "+1", "+ 1", "(+1)", "( +2 )": someone bringing a friend.
const PLUS_ONE = /\(?\s*\+\s?[0-9]{1,2}(?![0-9])\s*\)?/gu;

const MARKER = 'in|yes|ok(?:ay)?|pr[ée]sente?|dispo|partante?|oui|حاضر|موجود|نعم|معاك';
// A marker before the name, as its own word: "in Yassine", "IN: Yassine",
// "(in) Yassine", or alone.
const MARKER_START = new RegExp(`^\\(?\\s*(?:${MARKER})\\s*\\)?(?:\\s*:\\s*|\\s+[-–—]?\\s*|$)`, 'iu');
// A marker after the name: "Yassine in", "Yassine (in)", "Yassine - in",
// "Yassine: in", "Yassine OK!".
const MARKER_END = new RegExp(`(?:\\s*[:(]\\s*|\\s+[-–—]?\\s*)(?:${MARKER})\\s*\\)?[.!]*$`, 'iu');

// A WhatsApp message that only signs its sender up.
const SIGN_UP = new RegExp(
  `^(?:[\\s.,!:()]|${MARKER}|[✅✓✔☑👍]|[\\u{1F3FB}-\\u{1F3FF}\\uFE0F]|\\+\\s?1)+$`,
  'iu',
);

// WhatsApp's line prefixes: a copied iPhone message "[12/05, 18:31] " or
// "[12/05/2026, 6:31:02 PM] ", an exported Android line
// "12/05/2026, 18:31 - ". The rest of the line is "Sender: text".
const WA_DATE = `${DIGIT}{1,4}[/.\\-]${DIGIT}{1,2}(?:[/.\\-]${DIGIT}{2,4})?`;
const WA_TIME = `${DIGIT}{1,2}[:.]${DIGIT}{2}(?:[:.]${DIGIT}{2})?(?:\\s?[ap]\\.?\\s?m\\.?)?`;
const WA_IPHONE = new RegExp(`^\\[${WA_DATE},?\\s*${WA_TIME}\\]\\s*`, 'iu');
const WA_ANDROID = new RegExp(`^${WA_DATE},?\\s+${WA_TIME}\\s*[-–]\\s+`, 'iu');

// A clock time or a short date anywhere in a line: what makes the chat's
// first line a heading ("Sunday 18:30", "Foot dimanche 20h", "Sun 12/05").
const CLOCK = new RegExp(
  `${DIGIT}{1,2}\\s?(?:[:h.]\\s?${DIGIT}{2}|h(?!\\p{L})|[ap]\\.?m(?!\\p{L}))|${DIGIT}{1,2}/${DIGIT}{1,2}`,
  'iu',
);
// A line that is only a time: 18h30, 20h, 8pm, 8 p.m.
const TIME_ONLY = new RegExp(
  `^${DIGIT}{1,2}\\s?(?:[:h.]\\s?${DIGIT}{2}|h\\s?${DIGIT}{0,2}|[ap]\\.?\\s?m\\.?)$`,
  'iu',
);
const QUESTION = /[?؟]$/u;
// A link (https://…, www.…) or a placeholder in angle brackets.
const NOT_A_NAME = /:\/\/|(?:^|\s)www\.|^<.*>$/iu;
const LETTER = /\p{L}/u;
const LETTERS = /\p{L}/gu;

type Line =
  | { kind: 'text'; text: string }
  | { kind: 'sender'; name: string }
  | { kind: 'skip' };

// A line as WhatsApp wrote it, or as typed.
function readLine(line: string): Line {
  const prefix = line.match(WA_IPHONE) ?? line.match(WA_ANDROID);
  if (!prefix) return { kind: 'text', text: line };
  const rest = line.slice(prefix[0].length);
  const colon = rest.indexOf(':');
  // No sender: a notice from WhatsApp itself.
  if (colon <= 0) return { kind: 'skip' };
  const message = rest.slice(colon + 1).trim();
  if (message && SIGN_UP.test(message)) return { kind: 'sender', name: rest.slice(0, colon) };
  return { kind: 'text', text: message };
}

function withoutEmoji(text: string): string {
  return text.replace(EMOJI, ' ').replace(/\s+/g, ' ').trim();
}

function isTime(text: string): boolean {
  return TIME_ONLY.test(text.replace(/\s+/g, ' ').trim());
}

// One pasted piece as a name, or '' when nothing name-like is left.
function toName(piece: string): string {
  if (piece.length > PIECE_MAX) return '';
  let name = withoutEmoji(piece);
  if (isTime(name) || NOT_A_NAME.test(name)) return '';
  let before;
  do {
    before = name;
    name = name
      .replace(PLUS_ONE, ' ')
      .replace(LIST_NUMBER, '')
      .replace(EDGE_START, '')
      .replace(EDGE_END, '')
      .replace(MARKER_START, '')
      .replace(MARKER_END, '')
      .replace(/\s+/g, ' ')
      .trim();
  } while (name !== before);
  if (name.split(' ').length > WORDS_MAX) return '';
  name = clean(name, NAME_MAX);
  if (isTime(name) || (name.match(LETTERS)?.length ?? 0) < 2) return '';
  return name;
}

export function parseNames(text: string): PastedNames {
  const pieces: string[] = [];
  let first = true;
  for (const raw of text.normalize('NFC').replace(INVISIBLE, '').split(LINES)) {
    if (!raw.trim()) continue;
    const line = readLine(raw.trim());
    if (line.kind === 'skip') continue;
    if (line.kind === 'sender') {
      pieces.push(line.name);
      continue;
    }
    const bare = withoutEmoji(line.text);
    // Lines without a letter (emoji, rules, numbers) come to nothing, and
    // don't count as the first line.
    if (!LETTER.test(bare)) continue;
    if (first) {
      first = false;
      if (QUESTION.test(bare) || CLOCK.test(bare)) continue;
    }
    for (const piece of line.text.split(SEPARATORS)) {
      if (!QUESTION.test(withoutEmoji(piece))) pieces.push(piece);
    }
  }

  const names: string[] = [];
  const seen = new Set<string>();
  for (const piece of pieces) {
    const name = toName(piece);
    const key = name.toLowerCase();
    if (!name || seen.has(key)) continue;
    seen.add(key);
    names.push(name);
    if (names.length === NAMES_MAX) break;
  }

  const format = formatForCount(names.length);
  return {
    names,
    format,
    players: names.slice(0, 2 * format),
    substitutes: names.slice(2 * format),
  };
}
