import { describe, expect, it } from 'vitest';
import { equivalentPath } from '@/lib/site';

describe('equivalentPath', () => {
  it('leads from a homepage to the other homepage', () => {
    expect(equivalentPath('/', 'fr')).toBe('/fr');
    expect(equivalentPath('/fr', 'ar')).toBe('/ar');
    expect(equivalentPath('/ar', 'en')).toBe('/');
  });

  it('leads from the builder to the builder', () => {
    expect(equivalentPath('/lineup-builder', 'fr')).toBe('/fr/createur-de-compo');
    expect(equivalentPath('/fr/createur-de-compo', 'ar')).toBe('/ar/lineup-builder');
    expect(equivalentPath('/ar/lineup-builder/', 'en')).toBe('/lineup-builder');
  });

  it('drops a shared lineup on the way', () => {
    expect(equivalentPath('/lineup-builder?l=abc', 'ar')).toBe('/ar/lineup-builder');
  });

  it('leads from any other page to the homepage', () => {
    expect(equivalentPath('/blog/organize-weekly-football-game', 'fr')).toBe('/fr');
    expect(equivalentPath('/privacy', 'ar')).toBe('/ar');
    expect(equivalentPath('/fr/blog', 'en')).toBe('/');
    expect(equivalentPath('/no-such-page', 'en')).toBe('/');
  });
});
