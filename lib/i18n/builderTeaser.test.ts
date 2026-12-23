import { describe, expect, it } from 'vitest';
import { demoTeams, ORDER } from '@/components/sections/BuilderDemo';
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

    it(`${locale}: ten names, each flying once, onto the row that shows it`, () => {
      expect(demo.names).toHaveLength(10);
      expect(ORDER).toHaveLength(demo.names.length);
      expect([...ORDER].sort((a, b) => a - b)).toEqual(demo.names.map((_, i) => i));
      // Name k of the flight order lands on row k/2 of team k%2.
      const teams = demoTeams(demo.names);
      expect(teams[0]).toHaveLength(5);
      expect(teams[1]).toHaveLength(5);
      ORDER.forEach((i, k) => expect(teams[k % 2][Math.floor(k / 2)]).toBe(demo.names[i]));
    });
  }
});
