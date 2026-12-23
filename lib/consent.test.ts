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
});
