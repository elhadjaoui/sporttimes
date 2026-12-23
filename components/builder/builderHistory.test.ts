import { describe, expect, it } from 'vitest';
import {
  builderUrl,
  entryState,
  isOwn,
  openingStep,
  readEntry,
  rememberOwn,
  type Entry,
} from './builderHistory';

// A sessionStorage stand-in.
function memory(): Pick<Storage, 'getItem' | 'setItem'> & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
  };
}

describe('builderUrl', () => {
  it('writes the visitor’s own lineup with e=1, or e=pitch on the pitch', () => {
    expect(builderUrl('/lineup-builder', 'abc', 'check')).toBe('/lineup-builder?l=abc&e=1');
    expect(builderUrl('/fr/createur-de-compo', 'abc', 'pitch')).toBe(
      '/fr/createur-de-compo?l=abc&e=pitch'
    );
  });
});

describe('history entries', () => {
  it('reads back what it wrote, beside Next’s own keys', () => {
    const entry: Entry = { step: 'check', prev: 'paste', details: true };
    expect(readEntry({ __NA: true, ...entryState(entry) })).toEqual(entry);
    expect(readEntry(entryState({ step: 'paste' }))).toEqual({ step: 'paste' });
  });

  it('ignores entries it didn’t write', () => {
    expect(readEntry(null)).toBeNull();
    expect(readEntry({ __NA: true })).toBeNull();
    expect(readEntry({ builder: { step: 'nowhere' } })).toBeNull();
    expect(readEntry({ builder: 'check' })).toBeNull();
  });

  it('drops a previous step it doesn’t know', () => {
    expect(readEntry({ builder: { step: 'check', prev: 'elsewhere' } })).toEqual({ step: 'check' });
  });
});

describe('own lineups', () => {
  it('remembers the lineups this tab made', () => {
    const store = memory();
    expect(isOwn(store, 'abc')).toBe(false);
    rememberOwn(store, 'abc');
    rememberOwn(store, 'def');
    expect(isOwn(store, 'abc')).toBe(true);
    expect(isOwn(store, 'def')).toBe(true);
    expect(isOwn(store, 'xyz')).toBe(false);
    expect(isOwn(store, null)).toBe(false);
  });

  it('keeps the latest few, once each', () => {
    const store = memory();
    for (let i = 0; i < 40; i++) rememberOwn(store, `v${i}`);
    rememberOwn(store, 'v39');
    expect(isOwn(store, 'v39')).toBe(true);
    expect(isOwn(store, 'v0')).toBe(false);
    const kept = JSON.parse([...store.data.values()][0]) as string[];
    expect(new Set(kept).size).toBe(kept.length);
    expect(kept.length).toBeLessThanOrEqual(20);
  });

  it('works without storage, or with a broken one', () => {
    expect(isOwn(null, 'abc')).toBe(false);
    expect(() => rememberOwn(null, 'abc')).not.toThrow();
    const broken = {
      getItem: () => '{not json',
      setItem: () => {
        throw new Error('quota');
      },
    };
    expect(isOwn(broken, 'abc')).toBe(false);
    expect(() => rememberOwn(broken, 'abc')).not.toThrow();
  });
});

describe('openingStep', () => {
  const base = { entry: null, edit: null, lineup: true, own: false };

  it('opens a link someone sent as the shared view', () => {
    expect(openingStep(base)).toBe('shared');
  });

  it('opens the visitor’s own lineup where they left it', () => {
    expect(openingStep({ ...base, edit: '1', own: true })).toBe('check');
    expect(openingStep({ ...base, edit: 'pitch', own: true })).toBe('pitch');
  });

  it('treats e=1 copied from someone else’s address bar as a shared link', () => {
    expect(openingStep({ ...base, edit: '1' })).toBe('shared');
    expect(openingStep({ ...base, edit: 'pitch' })).toBe('shared');
  });

  it('follows this tab’s own history entry (a reload, Back from another page)', () => {
    expect(openingStep({ ...base, edit: '1', entry: { step: 'check' } })).toBe('check');
    expect(openingStep({ ...base, edit: '1', entry: { step: 'paste' } })).toBe('paste');
    expect(openingStep({ ...base, entry: { step: 'shared' } })).toBe('shared');
  });

  it('opens the paste box when there is no lineup', () => {
    expect(openingStep({ ...base, lineup: false })).toBe('paste');
    expect(openingStep({ ...base, lineup: false, edit: '1', own: true })).toBe('paste');
    expect(openingStep({ ...base, lineup: false, entry: { step: 'check' } })).toBe('paste');
  });
});
