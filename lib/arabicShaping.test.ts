import { describe, expect, it } from 'vitest';
import { drawnArabicWords } from '@/lib/arabicShaping';

const BASE = /[؀-ۿ]/;
const FORM = /[ﭐ-﷿ﹰ-﻿]/;

describe('drawnArabicWords', () => {
  // The renderer drops the dots of composite letters once one text node
  // mixes a base letter with presentation forms.
  it.each(['سفيان', 'الفريق ب', 'مباريات', 'نجوم الحي'])(
    'never mixes a base letter with presentation forms in one node (%s)',
    (text) => {
      for (const word of drawnArabicWords(text)) {
        for (const node of word) {
          expect(BASE.test(node) && FORM.test(node)).toBe(false);
        }
      }
    }
  );
});
