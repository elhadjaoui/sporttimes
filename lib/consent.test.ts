import { describe, expect, it } from 'vitest';
import { withoutLineup } from '@/lib/consent';

describe('withoutLineup', () => {
  it('removes the lineup and keeps the rest', () => {
    expect(withoutLineup('https://sporttimes.app/lineup-builder?l=abc&x=1#top')).toBe(
      'https://sporttimes.app/lineup-builder?x=1#top'
    );
    expect(withoutLineup('https://sporttimes.app/lineup-builder?l=abc')).toBe(
      'https://sporttimes.app/lineup-builder'
    );
  });

  it('leaves other addresses alone', () => {
    expect(withoutLineup('https://sporttimes.app/?ref=a')).toBe('https://sporttimes.app/?ref=a');
    expect(withoutLineup('not a url')).toBe('not a url');
  });

  it('returns an address without a lineup unchanged', () => {
    for (const href of [
      'https://sporttimes.app/lineup-builder',
      'https://sporttimes.app/?b=2&a=1&a=%20x#top',
      'https://sporttimes.app',
      '/blog?x=a+b',
    ]) {
      expect(withoutLineup(href)).toBe(href);
    }
  });

  it('keeps other parameters and the hash', () => {
    expect(withoutLineup('https://sporttimes.app/fr?b=2&l=abc&a=1#top')).toBe(
      'https://sporttimes.app/fr?b=2&a=1#top'
    );
  });

  it('handles relative addresses', () => {
    expect(withoutLineup('/lineup-builder?l=abc&x=1#top')).toBe('/lineup-builder?x=1#top');
    expect(withoutLineup('/lineup-builder?l=abc')).toBe('/lineup-builder');
  });
});
