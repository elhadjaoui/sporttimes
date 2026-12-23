import { describe, expect, it } from 'vitest';
import { splitWhen } from '@/lib/matchday';
import {
  dayChips,
  daysFrom,
  dayText,
  fromDateInput,
  joinWhen,
  readWhen,
  TIME_CHIPS,
  toDateInput,
  weekdayName,
} from '@/lib/whenChips';

// Wednesday 23 December 2026, evening.
const NOW = new Date(2026, 11, 23, 19, 5);
const WORDS = { en: { today: 'Today', tomorrow: 'Tomorrow' }, fr: { today: 'Aujourd’hui', tomorrow: 'Demain' }, ar: { today: 'اليوم', tomorrow: 'غدًا' } };

describe('dayChips', () => {
  it('gives a week: Today, Tomorrow, then the weekdays by name', () => {
    const chips = dayChips(NOW, 'en', WORDS.en);
    expect(chips.map((chip) => chip.label)).toEqual([
      'Today',
      'Tomorrow',
      'Friday',
      'Saturday',
      'Sunday',
      'Monday',
      'Tuesday',
    ]);
    // Today and Tomorrow write the weekday, so the graphic still reads
    // right on another day.
    expect(chips.map((chip) => chip.value)).toEqual([
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
      'Sunday',
      'Monday',
      'Tuesday',
    ]);
  });

  it('names the days in French, capitalised, and in Arabic', () => {
    expect(dayChips(NOW, 'fr', WORDS.fr).map((chip) => chip.value)).toEqual([
      'Mercredi',
      'Jeudi',
      'Vendredi',
      'Samedi',
      'Dimanche',
      'Lundi',
      'Mardi',
    ]);
    const ar = dayChips(NOW, 'ar', WORDS.ar);
    expect(ar[0]).toEqual({ label: 'اليوم', value: 'الأربعاء' });
    expect(ar[4].value).toBe('الأحد');
  });

  it('crosses months and years', () => {
    const chips = dayChips(new Date(2026, 11, 30), 'en', WORDS.en);
    expect(chips[2].value).toBe('Friday');
    expect(new Set(chips.map((chip) => chip.value)).size).toBe(7);
  });
});

describe('dayText', () => {
  it('writes the weekday within the week, and the date further out', () => {
    expect(dayText(new Date(2026, 11, 27), NOW, 'en')).toBe('Sunday');
    expect(dayText(new Date(2027, 0, 3), NOW, 'en')).toBe('Sunday 3 Jan');
    expect(dayText(new Date(2027, 0, 3), NOW, 'fr')).toBe('Dimanche 3 janv.');
    expect(dayText(new Date(2027, 0, 3), NOW, 'ar')).toMatch(/^الأحد، 3 /);
  });

  it('counts whole days, whatever the hour', () => {
    expect(daysFrom(NOW, new Date(2026, 11, 24, 1))).toBe(1);
    expect(daysFrom(NOW, new Date(2026, 11, 23, 0))).toBe(0);
    // Across the spring clock change in Europe.
    expect(daysFrom(new Date(2027, 2, 27, 12), new Date(2027, 2, 29, 12))).toBe(2);
  });
});

describe('when text', () => {
  it('joins a day and a time the graphic splits back', () => {
    for (const day of ['Sunday', 'Sunday 3 Jan', 'Dimanche 3 janv.', 'الأحد، 3 يناير', '']) {
      for (const time of [...TIME_CHIPS, '21:15', '']) {
        const text = joinWhen(day, time);
        expect(readWhen(text)).toEqual({ day, time });
        if (day || time) expect(splitWhen(text)).toEqual({ ...(day && { day }), ...(time && { time }) });
      }
    }
  });

  it('reads a typed when', () => {
    expect(readWhen('Jeudi 20 h')).toEqual({ day: 'Jeudi', time: '20 h' });
    expect(readWhen('')).toEqual({ day: '', time: '' });
  });

  it('stays within the link’s limit', () => {
    expect(Array.from(joinWhen('x'.repeat(60), '18:30'))).toHaveLength(40);
  });
});

describe('date input', () => {
  it('reads and writes local dates', () => {
    expect(toDateInput(new Date(2027, 0, 3))).toBe('2027-01-03');
    expect(fromDateInput('2027-01-03')?.getDate()).toBe(3);
    expect(fromDateInput('')).toBeNull();
    expect(weekdayName(fromDateInput('2027-01-03')!, 'en')).toBe('Sunday');
  });
});
