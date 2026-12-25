import { describe, expect, it } from 'vitest';
import { appStoreUrl } from '@/lib/appStore';
import { getArticles } from '@/lib/blog';
import { LOCALES } from '@/lib/i18n/languages';
import { playStoreUrl } from '@/lib/playStore';

const STORE_LINK = /<a href="(https:\/\/(?:apps\.apple\.com|play\.google\.com)[^"]*)"([^>]*)>/g;

describe('store links in articles', () => {
  for (const locale of LOCALES)
    it(`go out tagged, with data-store (${locale})`, () => {
      const links = getArticles(locale).flatMap((article) =>
        Array.from(article.html.matchAll(STORE_LINK), ([, href, rest]) => ({
          href: href.replace(/&amp;/g, '&'),
          rest,
        }))
      );
      expect(links.length).toBeGreaterThan(0);
      for (const { href, rest } of links) {
        const google = href.startsWith('https://play.google.com');
        expect(href).toBe(google ? playStoreUrl('blog') : appStoreUrl('blog'));
        expect(rest).toContain(`data-store="${google ? 'google' : 'apple'}"`);
      }
    });
});
