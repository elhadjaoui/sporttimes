// How wide a text is in a TrueType font, from the font file itself: the
// character map (cmap, formats 4 and 12) and the advance widths (hmtx).
// The share-image renderer (lib/lineupImage.tsx) uses it where it can't
// let the renderer cut a text with an ellipsis itself: Arabic, which it
// draws as boxes of already-joined letters (lib/arabicShaping.ts). No
// kerning and no shaping: the text is measured as the code points it is
// drawn with.

export type FontMetrics = {
  unitsPerEm: number;
  // The vertical metrics, in font units: hhea's ascender and descender
  // (the descender negative), OS/2's typographic ones, and the bounding
  // box of all glyphs (head).
  ascender: number;
  descender: number;
  typoAscender: number;
  typoDescender: number;
  yMin: number;
  yMax: number;
  // Advance width of a character, in font units; 0 when the font lacks it.
  advance(codePoint: number): number;
  // The kerning between two characters, in font units (GPOS pair
  // adjustment, as the renderer's opentype.js applies it when it draws).
  kerning(left: number, right: number): number;
  has(codePoint: number): boolean;
};

export function fontMetrics(data: Uint8Array): FontMetrics {
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const tables = new Map<string, number>();
  const numTables = view.getUint16(4);
  for (let i = 0; i < numTables; i++) {
    const record = 12 + i * 16;
    const tag = String.fromCharCode(...data.subarray(record, record + 4));
    tables.set(tag, view.getUint32(record + 8));
  }
  const table = (tag: string) => {
    const offset = tables.get(tag);
    if (offset === undefined) throw new Error(`font has no ${tag} table`);
    return offset;
  };

  const head = table('head');
  const hhea = table('hhea');
  const os2 = tables.get('OS/2');
  const unitsPerEm = view.getUint16(head + 18);
  const ascender = view.getInt16(hhea + 4);
  const descender = view.getInt16(hhea + 6);
  const metricCount = view.getUint16(hhea + 34);
  const hmtx = table('hmtx');
  const glyphAdvance = (glyph: number) =>
    view.getUint16(hmtx + 4 * Math.min(glyph, metricCount - 1));

  const glyphOf = characterMap(view, table('cmap'));
  const gpos = tables.get('GPOS');
  const pairKerning = gpos === undefined ? () => 0 : kerningOf(view, gpos);
  return {
    unitsPerEm,
    ascender,
    descender,
    typoAscender: os2 === undefined ? ascender : view.getInt16(os2 + 68),
    typoDescender: os2 === undefined ? descender : view.getInt16(os2 + 70),
    yMin: view.getInt16(head + 38),
    yMax: view.getInt16(head + 42),
    advance: (codePoint) => {
      const glyph = glyphOf(codePoint);
      return glyph ? glyphAdvance(glyph) : 0;
    },
    kerning: (left, right) => {
      const a = glyphOf(left);
      const b = glyphOf(right);
      return a && b ? pairKerning(a, b) : 0;
    },
    has: (codePoint) => glyphOf(codePoint) !== 0,
  };
}

// The 'kern' feature's pair adjustments (GPOS lookup type 2) for the
// default script, read the way opentype.js reads them: the lookups in the
// feature's order, and the first subtable that covers the left glyph
// decides (a class pair without a value is 0).
function kerningOf(view: DataView, gpos: number): (left: number, right: number) => number {
  const u16 = (at: number) => view.getUint16(at);
  const scriptList = gpos + u16(gpos + 4);
  const featureList = gpos + u16(gpos + 6);
  const lookupList = gpos + u16(gpos + 8);

  // The default script: DFLT, else latn (as opentype.js picks it).
  const scripts = new Map<string, number>();
  for (let i = 0; i < u16(scriptList); i++) {
    const record = scriptList + 2 + i * 6;
    scripts.set(tag(view, record), scriptList + u16(record + 4));
  }
  const script = scripts.get('DFLT') ?? scripts.get('latn');
  if (script === undefined || u16(script) === 0) return () => 0;
  const langSys = script + u16(script);

  const lookups: number[] = [];
  for (let i = 0; i < u16(langSys + 4); i++) {
    const feature = u16(langSys + 6 + i * 2);
    const record = featureList + 2 + feature * 6;
    if (tag(view, record) !== 'kern') continue;
    const table = featureList + u16(record + 4);
    for (let j = 0; j < u16(table + 2); j++) {
      const lookup = lookupList + u16(lookupList + 2 + u16(table + 4 + j * 2) * 2);
      if (u16(lookup) === 2) lookups.push(lookup);
    }
    break;
  }

  const valueSize = (format: number) => {
    let size = 0;
    for (let bit = format & 0xff; bit; bit >>= 1) size += (bit & 1) * 2;
    return size;
  };
  // Where XAdvance sits in a value record, or -1 when it has none.
  const xAdvanceAt = (format: number) =>
    format & 4 ? ((format & 1) + ((format >> 1) & 1)) * 2 : -1;

  return (left, right) => {
    for (const lookup of lookups) {
      for (let s = 0; s < u16(lookup + 4); s++) {
        const sub = lookup + u16(lookup + 6 + s * 2);
        const covered = coverageIndex(view, sub + u16(sub + 2), left);
        if (covered < 0) continue;
        const format1 = u16(sub + 4);
        const x = xAdvanceAt(format1);
        const recordSize = valueSize(format1) + valueSize(u16(sub + 6));
        if (u16(sub) === 1) {
          const set = sub + u16(sub + 10 + covered * 2);
          for (let p = 0; p < u16(set); p++) {
            const pair = set + 2 + p * (2 + recordSize);
            if (u16(pair) === right) return x < 0 ? 0 : view.getInt16(pair + 2 + x);
          }
          continue;
        }
        if (u16(sub) === 2) {
          const class1 = glyphClass(view, sub + u16(sub + 8), left);
          const class2 = glyphClass(view, sub + u16(sub + 10), right);
          const class2Count = u16(sub + 14);
          if (x < 0) return 0;
          const record = sub + 16 + (class1 * class2Count + class2) * recordSize;
          return view.getInt16(record + x);
        }
      }
    }
    return 0;
  };
}

function tag(view: DataView, at: number) {
  return String.fromCharCode(
    view.getUint8(at),
    view.getUint8(at + 1),
    view.getUint8(at + 2),
    view.getUint8(at + 3),
  );
}

function coverageIndex(view: DataView, table: number, glyph: number): number {
  const count = view.getUint16(table + 2);
  if (view.getUint16(table) === 1) {
    for (let i = 0; i < count; i++) if (view.getUint16(table + 4 + i * 2) === glyph) return i;
    return -1;
  }
  for (let i = 0; i < count; i++) {
    const range = table + 4 + i * 6;
    const start = view.getUint16(range);
    if (glyph >= start && glyph <= view.getUint16(range + 2)) {
      return view.getUint16(range + 4) + glyph - start;
    }
  }
  return -1;
}

function glyphClass(view: DataView, table: number, glyph: number): number {
  if (view.getUint16(table) === 1) {
    const start = view.getUint16(table + 2);
    const count = view.getUint16(table + 4);
    return glyph >= start && glyph < start + count ? view.getUint16(table + 6 + (glyph - start) * 2) : 0;
  }
  for (let i = 0; i < view.getUint16(table + 2); i++) {
    const range = table + 4 + i * 6;
    if (glyph >= view.getUint16(range) && glyph <= view.getUint16(range + 2)) {
      return view.getUint16(range + 4);
    }
  }
  return 0;
}

// The glyph for a code point (0 for none), from the Unicode subtable:
// format 12 (all planes) when there is one, else format 4 (the BMP).
function characterMap(view: DataView, cmap: number): (codePoint: number) => number {
  const count = view.getUint16(cmap + 2);
  let format4: number | undefined;
  let format12: number | undefined;
  for (let i = 0; i < count; i++) {
    const record = cmap + 4 + i * 8;
    const platform = view.getUint16(record);
    const encoding = view.getUint16(record + 2);
    const subtable = cmap + view.getUint32(record + 4);
    const unicode = platform === 0 || (platform === 3 && (encoding === 1 || encoding === 10));
    if (!unicode) continue;
    const format = view.getUint16(subtable);
    if (format === 12) format12 ??= subtable;
    else if (format === 4) format4 ??= subtable;
  }

  if (format12 !== undefined) {
    const table = format12;
    const groups = view.getUint32(table + 12);
    return (codePoint) => {
      let low = 0;
      let high = groups - 1;
      while (low <= high) {
        const mid = (low + high) >> 1;
        const group = table + 16 + mid * 12;
        const start = view.getUint32(group);
        const end = view.getUint32(group + 4);
        if (codePoint < start) high = mid - 1;
        else if (codePoint > end) low = mid + 1;
        else return view.getUint32(group + 8) + codePoint - start;
      }
      return 0;
    };
  }

  if (format4 === undefined) throw new Error('font has no Unicode character map');
  const table = format4;
  const segments = view.getUint16(table + 6) / 2;
  const ends = table + 14;
  const starts = ends + segments * 2 + 2;
  const deltas = starts + segments * 2;
  const rangeOffsets = deltas + segments * 2;
  return (codePoint) => {
    if (codePoint > 0xffff) return 0;
    for (let i = 0; i < segments; i++) {
      if (codePoint > view.getUint16(ends + i * 2)) continue;
      const start = view.getUint16(starts + i * 2);
      if (codePoint < start) return 0;
      const delta = view.getUint16(deltas + i * 2);
      const rangeOffset = view.getUint16(rangeOffsets + i * 2);
      if (rangeOffset === 0) return (codePoint + delta) & 0xffff;
      const at = rangeOffsets + i * 2 + rangeOffset + (codePoint - start) * 2;
      const glyph = view.getUint16(at);
      return glyph ? (glyph + delta) & 0xffff : 0;
    }
    return 0;
  };
}

// The width of a text in px at `size`, with `letterSpacing` px after
// every character (as a browser and the renderer add it). Without
// kerning, it is the width the renderer lays the text out at (it measures
// character by character); with it, the width it draws, and a browser's.
export function textWidth(
  metrics: FontMetrics,
  text: string,
  size: number,
  letterSpacing = 0,
  kerning = false,
): number {
  let units = 0;
  let count = 0;
  let previous: number | undefined;
  for (const char of text) {
    const code = char.codePointAt(0)!;
    units += metrics.advance(code);
    if (kerning && previous !== undefined) units += metrics.kerning(previous, code);
    previous = code;
    count++;
  }
  return (units / metrics.unitsPerEm) * size + count * letterSpacing;
}
