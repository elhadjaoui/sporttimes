import type { Locale } from '@/lib/i18n/languages';
import { DETAIL_MAX } from '@/lib/lineupCodec';
import { splitWhen } from '@/lib/matchday';

// The builder's "When" in taps: day chips (Today, Tomorrow, the next
// weekdays by name, or a picked date) and time chips. The lineup keeps
// one "when" text ("Sunday 18:30"), which the graphic splits back into
// its day and time (splitWhen), so the chips write and read that text.

// Dates in the page's language with Western digits: British English
// ("Sunday 3 Jan", 24-hour), French, Arabic.
const INTL: Record<Locale, string> = { en: 'en-GB', fr: 'fr-FR', ar: 'ar-u-nu-latn' };

export const TIME_CHIPS = ['18:00', '18:30', '19:00', '20:00'] as const;

export type DayChip = {
  // What the chip says: Today, Tomorrow, or the weekday.
  label: string;
  // What it writes on the graphic: always the weekday ("Sunday"), so a
  // graphic opened the next day still reads right.
  value: string;
};

function capitalised(text: string, locale: Locale): string {
  return text.charAt(0).toLocaleUpperCase(INTL[locale]) + text.slice(1);
}

function midnight(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

// Whole days from `now`'s date to `date`'s (a day with a clock change is
// still one day).
export function daysFrom(now: Date, date: Date): number {
  return Math.round((midnight(date) - midnight(now)) / 86_400_000);
}

export function weekdayName(date: Date, locale: Locale): string {
  return capitalised(new Intl.DateTimeFormat(INTL[locale], { weekday: 'long' }).format(date), locale);
}

// A day as the graphic shows it: the weekday within the coming week
// ("Sunday"), the weekday and date further out ("Sunday 10 Jan").
export function dayText(date: Date, now: Date, locale: Locale): string {
  const days = daysFrom(now, date);
  if (days >= 0 && days < 7) return weekdayName(date, locale);
  return capitalised(
    new Intl.DateTimeFormat(INTL[locale], { weekday: 'long', day: 'numeric', month: 'short' }).format(date),
    locale
  );
}

// Today, Tomorrow, then the five weekdays after, by name: a week of chips.
export function dayChips(now: Date, locale: Locale, words: { today: string; tomorrow: string }): DayChip[] {
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    const value = weekdayName(date, locale);
    return { label: i === 0 ? words.today : i === 1 ? words.tomorrow : value, value };
  });
}

// The lineup's "when" text as its day and time ('' for what's missing).
export function readWhen(text: string): { day: string; time: string } {
  const when = splitWhen(text);
  return { day: when.day ?? '', time: when.time ?? '' };
}

// The day and time as the lineup's one "when" text, within DETAIL_MAX.
export function joinWhen(day: string, time: string): string {
  return Array.from([day.trim(), time.trim()].filter(Boolean).join(' '))
    .slice(0, DETAIL_MAX)
    .join('')
    .trim();
}

// A date input's value (YYYY-MM-DD) as a local date, or null.
export function fromDateInput(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? null : date;
}

// A local date as a date input's value.
export function toDateInput(date: Date): string {
  const two = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}
