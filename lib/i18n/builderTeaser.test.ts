import { describe, expect, it } from 'vitest';
import { getDictionary, LOCALES } from '@/lib/i18n';
import { parseNames } from '@/lib/pasteNames';

// The homepage's builder demo (components/sections/BuilderDemo.tsx) shows
// a pasted list turning into names. It has to be what the real builder
// does with that list: the same ten names, in order, 5-a-side.
describe('builder teaser demo', () => {
  for (const locale of LOCALES) {
    const demo = getDictionary(locale).builderTeaser.demo;

    it(`${locale}: the pasted list reads as the demo's names, 5-a-side`, () => {
      const pasted = parseNames([demo.chat, ...demo.lines].join('\n'));
      expect(pasted.names).toEqual([...demo.names]);
      expect(pasted.format).toBe(5);
      expect(pasted.substitutes).toEqual([]);
    });

    it(`${locale}: each line holds its name as typed`, () => {
      expect(demo.lines).toHaveLength(demo.names.length);
      demo.lines.forEach((line, i) => expect(line).toContain(demo.names[i]));
    });
  }
});
