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
// - People who said no are not players: a piece with ❌ ✗ ✘ ❎ 🚫 ⛔, or
//   starting or ending with a decline word or phrase (out, no, non, nope,
//   maybe, peut-être, absent(e), pas là, pas dispo, je peux pas, لا, غايب,
//   غائب, مايمكنش, ربما) is dropped whole, not kept as the bare name. Whole
//   words only, so Martin, Nonie and Absalon stay.
// - A header that is neither a question nor a time ("Salut les gars", "Qui
//   est dispo ce soir") is the chat's first line dropped by a heuristic
//   (isHeader): it has three or more words, no list marker or comma, and
//   something follows it; and either it is longer, in words, than the median
//   of the lines that follow, or it is in Latin script with no capitalised
//   word while the following lines have some. A line of capitalised words
//   (name particles like de, la, van, ben allowed) is a full name and stays:
//   "Jean Pierre Dupont". Caseless scripts (Arabic) have no capitals to
//   check, so only the length rule applies to them.
// - "Karim (+1 Reda)" is Karim: the guest has no place of their own in the
//   lineup, so a named +1 is not added.
// - Duplicates also merge across Latin accents ("Zoé", "Zoe"), the first
//   spelling stays. Arabic letters are never folded.
// - "Ali/Omar" is two names when both sides are one word each.
// - Each name is composed (NFC), trimmed, its inner spaces collapsed, cleaned
//   as a link cleans it (lib/lineupCodec.ts clean(): no control or bidi
//   characters) and cut at NAME_MAX characters, never inside an emoji pair.
//   Arabic diacritics and tatweel stay.
// - At most two teams of 11 and SUBSTITUTES_MAX substitutes are kept; the
//   count of names beyond that comes back as `dropped`.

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
  // How many more names were pasted than two teams of 11 and a full bench
  // hold: not in `names`.
  dropped: number;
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
// tones, variation selectors, the keycap ring, flag letters and tag letters.
// Then the ticks that aren't emoji. The zero-width joiner is not one of them:
// it also lives inside Arabic words, so it goes only next to one of these.
const EMOJI_PARTS =
  '\\u{1F3FB}-\\u{1F3FF}\\uFE0E\\uFE0F\\u20E3\\u{1F1E6}-\\u{1F1FF}\\u{E0020}-\\u{E007F}\\u2713\\u2717\\u2718\\u221A';

// Built at load time so a browser without the Extended_Pictographic
// property (it came after the other Unicode properties) falls back to the
// emoji blocks instead of failing to load the builder. A joiner goes when
// it follows one of the pieces or comes right before one.
function emojiPattern(): RegExp {
  const join = (set: string) => new RegExp(`\\u200D(?=[${set}])|[${set}]\\u200D*`, 'gu');
  try {
    return join(`\\p{Extended_Pictographic}${EMOJI_PARTS}`);
  } catch {
    return join(`\\u{1F000}-\\u{1FAFF}\\u2300-\\u23FF\\u2600-\\u27BF\\u2B00-\\u2BFF${EMOJI_PARTS}`);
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

// "(+1 Reda)", "(+2 Reda et Sam)": a friend brought, named. The guest is
// not added to the lineup.
const PLUS_ONE_NAMED = new RegExp(`\\(\\s*\\+\\s?${'[0-9]{1,2}'}(?![0-9])[^)]*\\)`, 'gu');
// "+1", "+ 1", "(+1)", "( +2 )": someone bringing a friend.
const PLUS_ONE = /\(?\s*\+\s?[0-9]{1,2}(?![0-9])\s*\)?/gu;

const MARKER = 'in|yes|ok(?:ay)?|pr[ée]sente?|dispo|partante?|oui|حاضرة?|موجودة?|نعم|معاك';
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


// A decline: these symbols anywhere, or one of these words or phrases at
// the start or the end of the piece.
const DECLINE_SYMBOLS = /[❌✗✘❎⛔]|\u{1F6AB}/u;
const DECLINE_PHRASES = [
  'out',
  'no',
  'non',
  'nope',
  'maybe',
  'peut être',
  'peut etre',
  'absent',
  'absente',
  'pas là',
  'pas la',
  'pas dispo',
  'je peux pas',
  'لا',
  'غايب',
  'غائب',
  'مايمكنش',
  'ربما',
];
// What separates words when the piece is read as a list of them.
const NOT_WORD = /[^\p{L}\p{M}\p{N}]+/gu;

function declines(piece: string): boolean {
  if (DECLINE_SYMBOLS.test(piece)) return true;
  const words = ` ${piece.toLowerCase().replace(NOT_WORD, ' ').trim()} `;
  return DECLINE_PHRASES.some((phrase) => words.startsWith(` ${phrase} `) || words.endsWith(` ${phrase} `));
}

// Small words inside a name that are written in lowercase.
const PARTICLES = new Set(['de', 'du', 'des', 'la', 'le', 'van', 'von', 'der', 'den', 'di', 'da', 'dos', 'el', 'al', 'ben', 'bin', 'ibn', 'ould', 'ait', 'aït']);
const CAPITAL = /^\p{Lu}/u;
const LATIN = /\p{Script=Latin}/u;
const HEADER_WORDS_MIN = 3;

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

// Whether the chat's first line (words: its words) is a header and not a
// name; `following` is the cleaned lines after it. See the notes on the
// heading of this file.
function isHeader(words: string[], following: string[]): boolean {
  if (words.length < HEADER_WORDS_MIN || following.length === 0) return false;
  const latin = LATIN.test(words.join(''));
  const capitals = words.filter((word) => CAPITAL.test(word)).length;
  const fullName = latin && words.every((word) => CAPITAL.test(word) || PARTICLES.has(word.toLowerCase()));
  if (fullName) return false;
  if (words.length > median(following.map((line) => line.split(' ').length))) return true;
  return latin && capitals === 0 && following.some((line) => line.split(' ').some((word) => CAPITAL.test(word)));
}

const SLASH_PAIR = /^([\p{L}\p{M}'’.-]+)\s*\/\s*([\p{L}\p{M}'’.-]+)$/u;
const LIST_START = new RegExp(`^(?:[\\-–—•*·●▪◦‣⁃>@#№(]|${DIGIT}{1,3}[.)\\]:\\-–—\\s])`, 'u');

// "Ali/Omar" as two pieces, when both sides are one word.
function splitSlash(piece: string): string[] {
  const match = withoutEmoji(piece).replace(LIST_NUMBER, '').replace(EDGE_START, '').match(SLASH_PAIR);
  return match ? [match[1], match[2]] : [piece];
}

// The key two spellings of a name share: Latin accents and case folded.
// Arabic is left as written: a hamza or a dot changes the name.
function nameKey(name: string): string {
  return name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

// One pasted piece as a name, or '' when nothing name-like is left.
function toName(piece: string): string {
  if (piece.length > PIECE_MAX || declines(piece)) return '';
  let name = withoutEmoji(piece);
  if (isTime(name) || NOT_A_NAME.test(name)) return '';
  let before;
  do {
    before = name;
    name = name
      .replace(PLUS_ONE_NAMED, ' ')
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
  // Text lines, in order, with senders (already names) between.
  type Entry = { piece: string; line: boolean };
  const entries: Entry[] = [];
  let headerAt = -1;
  let headerWords: string[] = [];
  let first = true;
  for (const raw of text.normalize('NFC').replace(INVISIBLE, '').split(LINES)) {
    if (!raw.trim()) continue;
    const line = readLine(raw.trim());
    if (line.kind === 'skip') continue;
    if (line.kind === 'sender') {
      entries.push({ piece: line.name, line: false });
      continue;
    }
    const bare = withoutEmoji(line.text);
    // Lines without a letter (emoji, rules, numbers) come to nothing, and
    // don't count as the first line.
    if (!LETTER.test(bare)) continue;
    const pieces = line.text.split(SEPARATORS);
    if (first) {
      first = false;
      if (QUESTION.test(bare) || CLOCK.test(bare)) continue;
      const name = pieces.length === 1 && !LIST_START.test(bare) ? toName(line.text) : '';
      if (name) {
        headerAt = entries.length;
        headerWords = name.split(' ');
      }
    }
    for (const piece of pieces) {
      if (!QUESTION.test(withoutEmoji(piece))) entries.push({ piece, line: pieces.length === 1 });
    }
  }

  // The first line is a header when it reads like one next to what follows.
  if (headerAt >= 0) {
    const following = entries
      .slice(headerAt + 1)
      .filter((entry) => entry.line)
      .map((entry) => toName(entry.piece))
      .filter(Boolean);
    if (isHeader(headerWords, following)) entries.splice(headerAt, 1);
  }

  const names: string[] = [];
  const seen = new Set<string>();
  let dropped = 0;
  for (const entry of entries) {
    for (const piece of splitSlash(entry.piece)) {
      const name = toName(piece);
      const key = nameKey(name);
      if (!name || seen.has(key)) continue;
      seen.add(key);
      if (names.length === NAMES_MAX) dropped++;
      else names.push(name);
    }
  }

  const format = formatForCount(names.length);
  return {
    names,
    format,
    players: names.slice(0, 2 * format),
    substitutes: names.slice(2 * format),
    dropped,
  };
}
