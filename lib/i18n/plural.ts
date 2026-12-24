import { fill } from './fill';

// A counted phrase in every plural form a language can ask for. English
// and French only use `one` and `other` (French also `many`, for
// millions); Arabic uses all of them: 1, 2, 3 to 10, 11 to 99, and the
// rest. Every dictionary carries all five, so they share one shape. 0
// takes `other` in Arabic (its `zero` form isn't needed for these
// phrases). {n} is the count, written in Western digits.
export type Plural = {
  readonly one: string;
  readonly two: string;
  readonly few: string;
  readonly many: string;
  readonly other: string;
};

const rules = new Map<string, Intl.PluralRules>();

// Kept apart from the dictionaries, like fill(), so client components can
// import it without every language's text.
export function plural(forms: Plural, count: number, locale: string): string {
  let rule = rules.get(locale);
  if (!rule) {
    rule = new Intl.PluralRules(locale);
    rules.set(locale, rule);
  }
  const category = rule.select(count);
  const form = category === 'zero' ? forms.other : forms[category];
  return fill(form, { n: count });
}
