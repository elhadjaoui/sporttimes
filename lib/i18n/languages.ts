// Every language the site speaks, English first: it is the default for
// search engines and for readers whose language isn't here. No
// dictionaries in this file, so client components can import it.
export const LOCALES = ['en', 'fr', 'ar'] as const;
export type Locale = (typeof LOCALES)[number];

// How each language names itself. A link to a language is written in
// that language whatever page it sits on, so these stay out of the
// dictionaries.
//   short  the nav's language switch
//   label  the same link, for screen readers
//   read   the link to an article's version in this language
//   dir    reading direction of the language's pages
//   intl   locale for dates
export type Language = {
  short: string;
  label: string;
  read: string;
  dir: 'ltr' | 'rtl';
  intl: string;
};

export const LANGUAGES: Record<Locale, Language> = {
  en: {
    short: 'EN',
    label: 'English version',
    read: 'Read in English',
    dir: 'ltr',
    intl: 'en-GB',
  },
  fr: {
    short: 'FR',
    label: 'Version française',
    read: 'Lire en français',
    dir: 'ltr',
    intl: 'fr-FR',
  },
  ar: {
    short: 'عربي',
    label: 'النسخة العربية',
    read: 'اقرأ بالعربية',
    dir: 'rtl',
    // Western digits, as Morocco writes them.
    intl: 'ar-u-nu-latn',
  },
};

// A page's language versions for <link rel="alternate" hreflang>: in the
// order of LOCALES, with English as the default for every other language.
export function languageAlternates(
  paths: Partial<Record<Locale, string>>
): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const locale of LOCALES) {
    const path = paths[locale];
    if (path) languages[locale] = path;
  }
  if (paths.en) languages['x-default'] = paths.en;
  return languages;
}
