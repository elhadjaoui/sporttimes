import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { NAME_MAX, SUBSTITUTES_MAX } from '@/lib/lineup';
import { formatForCount, parseNames } from '@/lib/pasteNames';

const names = (text: string) => parseNames(text).names;

// n distinct names: Player 01, Player 02…
const players = (n: number) => Array.from({ length: n }, (_, i) => `Player ${String(i + 1).padStart(2, '0')}`);

describe('parseNames', () => {
  it("reads the spec's group-chat paste: 10 names, 5-a-side", () => {
    const result = parseNames(
      [
        "Sunday 18:30 ⚽ who's in?",
        '1. Yassine ✅',
        '2. Amin',
        '3. Nabil 👍',
        '4. Salma',
        '5. Akram',
        '6. Ali',
        '7. Omar',
        '8. Sam',
        '9. Leo',
        '10. Max',
      ].join('\n'),
    );
    expect(result).toEqual({
      names: ['Yassine', 'Amin', 'Nabil', 'Salma', 'Akram', 'Ali', 'Omar', 'Sam', 'Leo', 'Max'],
      format: 5,
      players: ['Yassine', 'Amin', 'Nabil', 'Salma', 'Akram', 'Ali', 'Omar', 'Sam', 'Leo', 'Max'],
      substitutes: [],
      dropped: 0,
    });
  });

  it('returns nothing for empty or blank text', () => {
    expect(parseNames('')).toEqual({ names: [], format: 5, players: [], substitutes: [], dropped: 0 });
    expect(parseNames('  \n\n \t ')).toEqual({ names: [], format: 5, players: [], substitutes: [], dropped: 0 });
  });

  it('splits on new lines, commas, Arabic commas and semicolons', () => {
    expect(names('Yassine, Amin,Nabil\r\nSalma; Akram ، Ali\rOmar؛ Sam')).toEqual([
      'Yassine',
      'Amin',
      'Nabil',
      'Salma',
      'Akram',
      'Ali',
      'Omar',
      'Sam',
    ]);
  });

  it.each([
    ['1. Yassine'],
    ['1.Yassine'],
    ['1) Yassine'],
    ['1- Yassine'],
    ['1 - Yassine'],
    ['1 Yassine'],
    ['01. Yassine'],
    ['#1 Yassine'],
    ['# 1 Yassine'],
    ['(1) Yassine'],
    ['- Yassine'],
    ['• Yassine'],
    ['* Yassine'],
    ['– Yassine'],
    ['١. Yassine'],
    ['1️⃣ Yassine'],
    ['@Yassine'],
  ])('strips the list marker in %j', (line) => {
    expect(names(line)).toEqual(['Yassine']);
  });

  it.each([
    ['Yassine ✅'],
    ['Yassine ✓'],
    ['Yassine ✔'],
    ['Yassine ✔️'],
    ['Yassine ☑'],
    ['✅ Yassine'],
    ['Yassine 👍🏽'],
    ['Yassine ⚽️🔥'],
    ['Yassine 👨‍👩‍👧'],
    ['Yassine 🇲🇦'],
    ['Yassine 🏴󠁧󠁢󠁥󠁮󠁧󠁿'],
    ['🧤Yassine'],
  ])('strips emojis and ticks in %j', (line) => {
    expect(names(line)).toEqual(['Yassine']);
  });

  it.each([
    ['Yassine +1'],
    ['Yassine + 1'],
    ['Yassine (+1)'],
    ['Yassine ( +1 )'],
    ['Yassine +2'],
    ['+1 Yassine'],
  ])('strips the "+1" note in %j and keeps the name', (line) => {
    expect(names(line)).toEqual(['Yassine']);
  });

  it.each([
    ['Yassine in'],
    ['Yassine IN'],
    ['Yassine (in)'],
    ['Yassine - in'],
    ['Yassine: in'],
    ['in Yassine'],
    ['IN: Yassine'],
    ['Yassine yes'],
    ['Yassine ok'],
    ['Yassine OK!'],
    ['Yassine présent'],
    ['Yassine présente'],
    ['Yassine dispo'],
    ['Yassine partant'],
    ['Yassine oui'],
    ['Yassine ✅ in'],
  ])('strips the sign-up marker in %j', (line) => {
    expect(names(line)).toEqual(['Yassine']);
  });

  it('strips Arabic sign-up markers', () => {
    expect(names('ياسين حاضر\nأمين معاك\nنبيل موجود\nسلمى نعم')).toEqual(['ياسين', 'أمين', 'نبيل', 'سلمى']);
  });

  it('keeps names that merely contain a marker word', () => {
    expect(names('Lin\nIngrid\nOkan\nYesenia\nMartin\nDispot')).toEqual([
      'Lin',
      'Ingrid',
      'Okan',
      'Yesenia',
      'Martin',
      'Dispot',
    ]);
  });

  it('drops the first line when it is a question', () => {
    expect(names('Qui est chaud dimanche ?\nYassine\nAmin')).toEqual(['Yassine', 'Amin']);
    expect(names('مين جاي الأحد؟\nياسين\nأمين')).toEqual(['ياسين', 'أمين']);
    // The first line counts even after blank lines.
    expect(names('\n\nWho is in?\nYassine')).toEqual(['Yassine']);
  });

  it('drops the first line when it gives a time or has no name in it', () => {
    expect(names('Foot dimanche 20h ⚽\nYassine\nAmin')).toEqual(['Yassine', 'Amin']);
    expect(names('Sunday 18:30\nYassine')).toEqual(['Yassine']);
    expect(names('⚽⚽⚽ 18:30\nYassine')).toEqual(['Yassine']);
  });

  it('takes the first line with letters in it as the first line', () => {
    expect(names('⚽⚽⚽\n---\nFoot dimanche 20h\nYassine')).toEqual(['Yassine']);
  });

  it('keeps a first line that is a name', () => {
    expect(names('Yassine\nAmin')).toEqual(['Yassine', 'Amin']);
    expect(names('Yassine, Amin, Nabil')).toEqual(['Yassine', 'Amin', 'Nabil']);
  });

  it('drops a question anywhere in the paste', () => {
    expect(names('Yassine\nAnyone else?\nAmin')).toEqual(['Yassine', 'Amin']);
  });

  it('drops emoji-only, number-only, time-only and punctuation-only lines', () => {
    expect(names('Yassine\n⚽⚽\n👍🏽\n12\n18:30\n18h30\n20h\n8pm\n12/05\n...\n---\n+212 612-345678\nAmin')).toEqual([
      'Yassine',
      'Amin',
    ]);
  });

  it('drops links and placeholders like <Media omitted>', () => {
    expect(
      names('Yassine\nhttps://maps.app.goo.gl/abc\nPitch: www.eastfield.com\n<Media omitted>\n<attached: photo.jpg>\nAmin'),
    ).toEqual(['Yassine', 'Amin']);
  });

  it('drops sentences: lines of more than five words', () => {
    expect(names('Yassine\nBring a white and a dark shirt\nAmin\nمحمد بن علي بن عمر')).toEqual([
      'Yassine',
      'Amin',
      'محمد بن علي بن عمر',
    ]);
  });

  it('reads a very long paste quickly', () => {
    const start = Date.now();
    const result = parseNames(`${'- '.repeat(20000)}x\n${'word '.repeat(20000)}\n${players(40).join('\n')}`);
    expect(Date.now() - start).toBeLessThan(1000);
    expect(result.names[0]).toBe('Player 01');
  });

  it('drops one-letter junk', () => {
    expect(names('Yassine\nx\n.\nA.\nAmin')).toEqual(['Yassine', 'Amin']);
  });

  it('trims and collapses the space inside a name', () => {
    expect(names('   Jean    Pierre  \n\tAmin\t')).toEqual(['Jean Pierre', 'Amin']);
  });

  it('removes leftover separators around a name', () => {
    expect(names('Yassine -\n- Amin -\nNabil :\nSalma.')).toEqual(['Yassine', 'Amin', 'Nabil', 'Salma']);
  });

  it('removes duplicates, case-insensitively, keeping the first spelling', () => {
    expect(names('Yassine\nAMIN\nyassine\nAmin ✅\nYASSINE +1')).toEqual(['Yassine', 'AMIN']);
  });

  it('treats composed and decomposed accents as the same name, and composes them', () => {
    const decomposed = 'Zoe\u0301';
    expect(names(`Zoé\n${decomposed}`)).toEqual(['Zoé']);
    expect(names(decomposed)).toEqual(['Zoé']);
  });

  it('keeps accents, apostrophes and hyphens', () => {
    expect(names("D'Angelo\nZoé\nAït\nN’Golo\nJean-Baptiste\nÉlodie\nBjörn")).toEqual([
      "D'Angelo",
      'Zoé',
      'Aït',
      'N’Golo',
      'Jean-Baptiste',
      'Élodie',
      'Björn',
    ]);
  });

  it('keeps Arabic names with their diacritics and tatweel', () => {
    expect(names('مُحَمَّد\nيـــوسف\nعبد الرحمن\nڭمال')).toEqual(['مُحَمَّد', 'يـــوسف', 'عبد الرحمن', 'ڭمال']);
  });

  it('reads an Arabic numbered list', () => {
    expect(
      names(
        [
          'ماتش الأحد 18:30 ⚽ شكون معانا؟',
          '1. ياسين ✅',
          '2. أمين',
          '3. نبيل 👍',
          '4. سلمى',
          '5. أكرم',
          '6. علي',
          '7. عمر',
          '8. سامي',
          '9. إلياس',
          '10. مهدي',
        ].join('\n'),
      ),
    ).toEqual(['ياسين', 'أمين', 'نبيل', 'سلمى', 'أكرم', 'علي', 'عمر', 'سامي', 'إلياس', 'مهدي']);
  });

  it('reads a French list with sign-up markers', () => {
    const result = parseNames(
      [
        'Five dimanche 18h30, qui est chaud\u00A0?',
        '1- Yassine présent',
        '2- Zoé ✅',
        '3- Théo (+1)',
        '4- Aït dispo',
        '5- Éloïse',
        '6- Noé',
        '7- Hugo',
        '8- Inès',
        '9- Léa',
        '10- Rémi',
        '11- Maël',
        '12- Chloé',
      ].join('\n'),
    );
    expect(result.names).toEqual([
      'Yassine',
      'Zoé',
      'Théo',
      'Aït',
      'Éloïse',
      'Noé',
      'Hugo',
      'Inès',
      'Léa',
      'Rémi',
      'Maël',
      'Chloé',
    ]);
    expect(result.format).toBe(6);
    expect(result.substitutes).toEqual([]);
  });

  describe('WhatsApp', () => {
    it('reads the message, not the sender, of copied iPhone messages', () => {
      expect(
        names(
          [
            "[12/05, 18:31] Yassine: Sunday 18:30 ⚽ who's in?",
            '1. Yassine',
            '2. Amin',
            '[12/05, 18:40] Nabil: Nabil ✅',
            '[12/05/2026, 18:42:10] Salma: Salma',
          ].join('\n'),
        ),
      ).toEqual(['Yassine', 'Amin', 'Nabil', 'Salma']);
    });

    it('reads the message of exported Android lines', () => {
      expect(
        names(
          [
            '12/05/2026, 18:31 - Yassine: Qui est chaud ?',
            '12/05/2026, 18:32 - Amin: Karim, Mehdi',
            '12.05.26, 18:33 - Nabil: Sofiane',
            '5/12/26, 6:34 PM - Max: Leo',
          ].join('\n'),
        ),
      ).toEqual(['Karim', 'Mehdi', 'Sofiane', 'Leo']);
    });

    it('takes the sender when the message is only a sign-up', () => {
      expect(
        names(
          [
            "[12/05, 18:31] Yassine: Sunday 18:30, who's in?",
            '[12/05, 18:32] Amin: in',
            '[12/05, 18:33] Nabil: ✅',
            '[12/05, 18:34] Salma: +1',
            '12/05/2026, 18:35 - Akram: 👍',
            '12/05/2026, 18:36 - Ali: présent',
          ].join('\n'),
        ),
      ).toEqual(['Amin', 'Nabil', 'Salma', 'Akram', 'Ali']);
    });

    it('ignores the marks and system lines of an export', () => {
      expect(
        names(
          [
            '\u200E12/05/2026, 18:30 - Messages and calls are end-to-end encrypted.',
            '\u200E[12/05, 18:31] Yassine: Amin',
            '[12/05/2026, 6:32:00\u202FPM] Nabil: Nabil',
          ].join('\n'),
        ),
      ).toEqual(['Amin', 'Nabil']);
    });

    it('does not take a reaction for a sign-up', () => {
      expect(names('[12/05, 18:32] Amin: 😂\n[12/05, 18:33] Nabil: ⚽⚽')).toEqual([]);
    });

    it('reads a typed "Name: in" line as the name, not as an export', () => {
      expect(names('Yassine\nAmin: in')).toEqual(['Yassine', 'Amin']);
    });
  });

  it('cuts long names at NAME_MAX characters without splitting an emoji pair or ending in a space', () => {
    const [long, spaced] = names(`${'x'.repeat(NAME_MAX + 10)}\n${'y'.repeat(NAME_MAX - 1)} tail`);
    expect(long).toBe('x'.repeat(NAME_MAX));
    expect(spaced).toBe('y'.repeat(NAME_MAX - 1));
    const [astral] = names('𝒜'.repeat(NAME_MAX + 5));
    expect(Array.from(astral)).toHaveLength(NAME_MAX);
    expect(astral).toBe('𝒜'.repeat(NAME_MAX));
  });

  it('keeps a 22-character Arabic name and a 28-character Latin name whole', () => {
    // Not first: a five-word first line over short ones reads as a header.
    expect(names('Jean-Baptiste Dupont-Lefèvre\nعبد الرحمن بن عبد الله')).toEqual([
      'Jean-Baptiste Dupont-Lefèvre',
      'عبد الرحمن بن عبد الله',
    ]);
  });

  it('removes control and bidi characters, as the link does', () => {
    expect(names('Sa\u202Em\u2066\u0007\nA\u200Bmin\u200F')).toEqual(['Sam', 'Amin']);
  });

  it('suggests 11-a-side with one substitute for 23 names', () => {
    const list = players(23);
    const result = parseNames(list.join('\n'));
    expect(result.format).toBe(11);
    expect(result.players).toEqual(list.slice(0, 22));
    expect(result.substitutes).toEqual([list[22]]);
    expect(result.names).toEqual(list);
  });

  it('leaves open spots in a 5-a-side for 3 names', () => {
    expect(parseNames('Yassine\nAmin\nNabil')).toEqual({
      names: ['Yassine', 'Amin', 'Nabil'],
      format: 5,
      players: ['Yassine', 'Amin', 'Nabil'],
      substitutes: [],
      dropped: 0,
    });
  });

  it('puts the names beyond two full teams on the bench, in the order pasted', () => {
    const result = parseNames(players(16).join(', '));
    expect(result.format).toBe(7);
    expect(result.substitutes).toEqual(['Player 15', 'Player 16']);
  });

  it(`keeps at most ${2 * 11 + SUBSTITUTES_MAX} names`, () => {
    const result = parseNames(players(50).join('\n'));
    expect(result.names).toHaveLength(2 * 11 + SUBSTITUTES_MAX);
    expect(result.substitutes).toHaveLength(SUBSTITUTES_MAX);
  });
});

describe('formatForCount', () => {
  it.each([
    [0, 5],
    [3, 5],
    [9, 5],
    [10, 5],
    [11, 5],
    [12, 6],
    [13, 6],
    [14, 7],
    [16, 7],
    [21, 7],
    [22, 11],
    [23, 11],
    [40, 11],
  ])('%i players play %i-a-side', (count, format) => {
    expect(formatForCount(count)).toBe(format);
  });
});

describe('people who said no', () => {
  it.each([
    '❌ Akram',
    'Nabil ❌',
    '✗ Sam',
    'Sam ✘',
    '❎ Leo',
    '🚫 Max',
    'Max ⛔',
    'Karim out',
    'out Karim',
    'Karim OUT',
    'Karim (absent)',
    'Salma absente',
    'Nabil — maybe',
    'Nabil non',
    'Karim nope',
    'Karim peut-être',
    'Karim peut etre',
    'Karim pas là',
    'Karim pas dispo',
    'Karim je peux pas',
    'سامي ❌',
    'مهدي غايب',
    'مهدي غائب',
    'مهدي لا',
    'مهدي مايمكنش',
    'مهدي ربما',
  ])('drops "%s"', (line) => {
    expect(names(`Amin\n${line}\nOmar`)).toEqual(['Amin', 'Omar']);
  });

  it('keeps names that only contain a decline word', () => {
    expect(names('Martin\nNonie\nAbsalon\nOutman\nNoah\nMaybelle\nلاعب')).toEqual([
      'Martin',
      'Nonie',
      'Absalon',
      'Outman',
      'Noah',
      'Maybelle',
      'لاعب',
    ]);
  });

  it('drops a WhatsApp sender who answered no', () => {
    expect(names('[12/05, 18:32] Amin: out\n[12/05, 18:33] Omar: in')).toEqual(['Omar']);
  });
});

describe('chat headers that are not questions or times', () => {
  it.each([
    ['Salut les gars\nAmin\nOmar'],
    ['Qui est dispo ce soir\nAmin\nOmar'],
    ['salut tout le monde\nAmin\nOmar'],
    ['هيا يا شباب\nأمين\nعمر'],
  ])('drops the first line of %j', (text) => {
    expect(names(text)).toHaveLength(2);
  });

  it('gives the names after a header', () => {
    expect(names('Salut les gars\nAmin\nOmar')).toEqual(['Amin', 'Omar']);
    expect(names('Qui est dispo ce soir\nAmin\nOmar')).toEqual(['Amin', 'Omar']);
  });

  it('keeps a first line of capitalised words: a full name', () => {
    expect(names('Jean Pierre Dupont\nAmin')).toEqual(['Jean Pierre Dupont', 'Amin']);
    expect(names('Jean de la Fontaine\nAmin\nOmar')).toEqual(['Jean de la Fontaine', 'Amin', 'Omar']);
  });

  it('keeps a first line that is as long as the others', () => {
    expect(names('Jean Pierre Dupont\nMarie Claire Martin\nAmin Ben Ali')).toHaveLength(3);
    expect(names('amin ben ali\nomar ben ali\nsam ben ali')).toHaveLength(3);
  });

  it('keeps a short first line, a list on one line and a numbered one', () => {
    expect(names('Amin\nOmar\nSam')).toEqual(['Amin', 'Omar', 'Sam']);
    expect(names('Amin, Omar, Sam\nLeo')).toEqual(['Amin', 'Omar', 'Sam', 'Leo']);
    expect(names('1. Salut les gars\nAmin')).toContain('Salut les gars');
  });

  it('keeps a lone line: nothing follows to compare with', () => {
    expect(names('Jean Pierre Dupont')).toEqual(['Jean Pierre Dupont']);
    expect(names('Salut les gars')).toEqual(['Salut les gars']);
  });

  it('drops an all-lowercase header when the names that follow are capitalised', () => {
    expect(names('qui vient ce soir\nAmin Ben\nOmar Ali\nSam Lee')).toEqual(['Amin Ben', 'Omar Ali', 'Sam Lee']);
  });
});

describe('the 33-name cap', () => {
  it('counts the names that did not fit', () => {
    const result = parseNames(players(36).join('\n'));
    expect(result.names).toHaveLength(22 + SUBSTITUTES_MAX);
    expect(result.dropped).toBe(3);
  });

  it('is zero when everything fits', () => {
    expect(parseNames(players(33).join('\n')).dropped).toBe(0);
    expect(parseNames('Amin').dropped).toBe(0);
  });

  it('does not count duplicates or junk past the cap', () => {
    expect(parseNames([...players(33), 'Player 01', '18h30', 'Extra One'].join('\n')).dropped).toBe(1);
  });
});

describe('small reading details', () => {
  it('keeps the name when a guest is named in the +1 note', () => {
    expect(names('Karim (+1 Reda)\nAmin')).toEqual(['Karim', 'Amin']);
    expect(names('Karim (+2 Reda et Sam)')).toEqual(['Karim']);
  });

  it('merges names that differ only by Latin accents, keeping the first spelling', () => {
    expect(names('Zoé\nZoe\nÉlodie\nelodie')).toEqual(['Zoé', 'Élodie']);
    expect(names('Zoe\nZoé')).toEqual(['Zoe']);
  });

  it('does not fold Arabic letters', () => {
    expect(names('أمين\nامين')).toEqual(['أمين', 'امين']);
  });

  it('splits "Ali/Omar" when both sides are one word', () => {
    expect(names('Ali/Omar\nSam / Leo\n3. Max/Noah ✅')).toEqual(['Ali', 'Omar', 'Sam', 'Leo', 'Max', 'Noah']);
  });

  it('leaves slashes alone otherwise', () => {
    expect(names('Jean Pierre/Omar')).toEqual(['Jean Pierre/Omar']);
    expect(names('Ali Ben/Omar')).toEqual(['Ali Ben/Omar']);
  });

  it('reads the Arabic feminine markers', () => {
    expect(names('سلمى حاضرة\nمنى موجودة\nموجودة: ليلى')).toEqual(['سلمى', 'منى', 'ليلى']);
  });

  it('strips a joiner next to an emoji but keeps one inside Arabic text', () => {
    expect(names('Yassine 👨‍👩‍👧')).toEqual(['Yassine']);
    expect(names('Yassine ‍⚽')).toEqual(['Yassine']);
    expect(names('كـ‍ـريم')).toEqual(['كـ‍ـريم']);
  });
});

describe('client-safe regular expressions', () => {
  // Safari before 16.4 throws on a lookbehind when the module loads (and
  // before 11.1 on a named group); both start with "(?<".
  it.each(['lib/pasteNames.ts', 'lib/lineupCodec.ts'])('%s has no lookbehind or named group', (file) => {
    const source = readFileSync(join(process.cwd(), file), 'utf8');
    expect(source).not.toContain('(?<');
  });
});
