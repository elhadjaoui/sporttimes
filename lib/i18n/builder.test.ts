import { describe, expect, it } from 'vitest';
import { getDictionary, LOCALES } from '@/lib/i18n';
import { plural } from '@/lib/i18n/plural';
import { parseNames } from '@/lib/pasteNames';

// The lineup builder's words (components/builder/).
describe('builder dictionary', () => {
  for (const locale of LOCALES) {
    const t = getDictionary(locale).builder;

    it(`${locale}: "Try an example" pastes eleven names: two teams of 5 and a sub`, () => {
      const pasted = parseNames(t.paste.exampleText);
      expect(pasted.names).toHaveLength(11);
      expect(pasted.format).toBe(5);
      expect(pasted.substitutes).toHaveLength(1);
      expect(pasted.dropped).toBe(0);
      // The chat's question and the sign-up marks are not names.
      for (const name of pasted.names) expect(name).not.toMatch(/[?؟✅👍+]|^(in|dispo|حاضر)$|\s(in|dispo|حاضر)$/u);
    });

    it(`${locale}: the counted phrases say their count`, () => {
      for (const n of [3, 10, 11, 22]) {
        expect(plural(t.paste.players, n, locale)).toContain(String(n));
        expect(plural(t.paste.open, n, locale)).toContain(String(n));
      }
    });
  }

  it('fr: a no-break space before ? ! : ;', () => {
    const texts: string[] = [];
    const walk = (value: unknown) => {
      if (typeof value === 'string') texts.push(value);
      else if (value && typeof value === 'object') Object.values(value).forEach(walk);
    };
    walk(getDictionary('fr').builder);
    for (const text of texts) {
      // Not the example list, which is pasted as people type it, and not
      // "18:30".
      if (text.includes('\n')) continue;
      expect(text).not.toMatch(/[^ \d][?!:;]/);
    }
  });
});

describe('plural', () => {
  const forms = { one: 'one {n}', two: 'two {n}', few: 'few {n}', many: 'many {n}', other: 'other {n}' };

  it('picks the English and French forms', () => {
    expect(plural(forms, 1, 'en')).toBe('one 1');
    expect(plural(forms, 2, 'en')).toBe('other 2');
    expect(plural(forms, 0, 'fr')).toBe('one 0');
    expect(plural(forms, 2, 'fr')).toBe('other 2');
  });

  it('picks the Arabic forms, with Western digits', () => {
    expect(plural(forms, 1, 'ar')).toBe('one 1');
    expect(plural(forms, 2, 'ar')).toBe('two 2');
    expect(plural(forms, 10, 'ar')).toBe('few 10');
    expect(plural(forms, 11, 'ar')).toBe('many 11');
    expect(plural(forms, 0, 'ar')).toBe('other 0');
    expect(plural(forms, 100, 'ar')).toBe('other 100');
  });

  it('reads Arabic counts right', () => {
    const t = getDictionary('ar').builder.paste;
    expect(plural(t.players, 10, 'ar')).toBe('✓ 10 لاعبين');
    expect(plural(t.players, 11, 'ar')).toBe('✓ 11 لاعبًا');
    expect(plural(t.players, 2, 'ar')).toBe('✓ لاعبان');
  });
});
