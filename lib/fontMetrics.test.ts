import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { fontMetrics, textWidth } from '@/lib/fontMetrics';

const font = (file: string) => fontMetrics(readFileSync(join(process.cwd(), 'app/fonts', file)));
const code = (char: string) => char.codePointAt(0)!;

// The expected values were read from the same files with fontTools.
describe('fontMetrics', () => {
  const anton = font('anton-regular.ttf');
  const inter = font('inter-bold.ttf');
  const cairo = font('cairo-black.ttf');

  it('reads the em and the vertical metrics', () => {
    expect(anton.unitsPerEm).toBe(2048);
    expect([anton.ascender, anton.descender]).toEqual([2409, -674]);
    expect([cairo.unitsPerEm, cairo.ascender, cairo.descender]).toEqual([1000, 1303, -571]);
    expect(cairo.yMin).toBeLessThan(0);
    expect(cairo.yMax).toBeGreaterThan(0);
  });

  it('reads advance widths from the character map', () => {
    expect(anton.advance(code('A'))).toBe(994);
    expect(inter.advance(code('W'))).toBe(2125);
    // An Arabic letter and one of its presentation forms (cmap format 4).
    expect(cairo.advance(code('ن'))).toBe(722);
    expect(cairo.advance(0xfee7)).toBe(343);
  });

  it('knows what a font lacks', () => {
    expect(anton.has(code('ن'))).toBe(false);
    expect(anton.advance(code('ن'))).toBe(0);
    expect(cairo.has(0x200c)).toBe(false);
    expect(cairo.has(code('…'))).toBe(true);
  });

  it('reads pair kerning from GPOS, class pairs included', () => {
    const pairs = Array.from('MATCHDAY')
      .slice(0, -1)
      .map((char, i) => inter.kerning(code(char), code('MATCHDAY'[i + 1])));
    expect(pairs).toEqual([0, -182, -65, 0, 0, -86, -161]);
  });

  it('measures text in px, with letter-spacing after every character', () => {
    expect(textWidth(inter, 'MATCHDAY', 32)).toBeCloseTo(193.03, 2);
    expect(textWidth(inter, 'MATCHDAY', 32, 6.4)).toBeCloseTo(193.03 + 8 * 6.4, 2);
    // Kerned: 494 units tighter.
    expect(textWidth(inter, 'MATCHDAY', 32, 0, true)).toBeCloseTo(193.03 - (494 / 2048) * 32, 2);
  });
});
