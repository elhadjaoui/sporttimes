// The lineup builder's place in the browser's history (LineupBuilder.tsx).
//
// Each step is a history entry, so a phone's Back gesture returns to the
// previous step instead of leaving the builder: paste → check pushes an
// entry, and so do the pitch, the details sheet and the shared view's
// buttons. The entry's state says which step it is; the address holds
// the lineup (?l=…), with e=1 (e=pitch on the pitch) on the visitor's own.
//
// Someone who copies the address bar sends e=1 along, so e=1 alone
// doesn't make a lineup the visitor's own: this tab must have made it
// (sessionStorage) or be on its own history entry (a reload). Otherwise it
// opens as a link someone sent.

export type Step = 'paste' | 'pitch' | 'check' | 'shared';

const STEPS: readonly Step[] = ['paste', 'pitch', 'check', 'shared'];

// How long the lineup waits to settle before the address follows it, and
// before a phone fetches its image ahead of Share.
export const SETTLE_MS = 400;

// The builder's own address for the visitor's lineup.
export function builderUrl(path: string, value: string, step: 'check' | 'pitch'): string {
  return `${path}?l=${value}&e=${step === 'pitch' ? 'pitch' : '1'}`;
}

// What the builder keeps in a history entry's state: the step, the step
// the entry was opened from (so "Edit names" can go Back instead of
// adding an entry), and whether the details sheet is open over it.
export type Entry = { step: Step; prev?: Step; details?: true };

const isStep = (value: unknown): value is Step => STEPS.includes(value as Step);

// The state to push or replace. Only the builder's key: Next.js copies
// its own keys in (and would skip its router bookkeeping if they were
// passed back to it).
export function entryState(entry: Entry): { builder: Entry } {
  return { builder: entry };
}

export function readEntry(state: unknown): Entry | null {
  const raw = (state as { builder?: unknown } | null)?.builder;
  if (!raw || typeof raw !== 'object') return null;
  const { step, prev, details } = raw as Record<string, unknown>;
  if (!isStep(step)) return null;
  return {
    step,
    ...(isStep(prev) ? { prev } : {}),
    ...(details === true ? { details: true as const } : {}),
  };
}

// ---- The lineups this tab made (their ?l= values), newest last.
type Store = Pick<Storage, 'getItem' | 'setItem'>;
const OWN_KEY = 'sporttimes.builder.own';
const OWN_MAX = 20;

// sessionStorage, where the browser allows it.
export function session(): Store | null {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

function ownValues(store: Store | null): string[] {
  try {
    const list: unknown = JSON.parse(store?.getItem(OWN_KEY) ?? '[]');
    return Array.isArray(list) ? list.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

export function rememberOwn(store: Store | null, value: string): void {
  if (!store) return;
  const list = ownValues(store).filter((v) => v !== value);
  list.push(value);
  try {
    store.setItem(OWN_KEY, JSON.stringify(list.slice(-OWN_MAX)));
  } catch {
    // Storage full or blocked: the history entry still marks a reload.
  }
}

export function isOwn(store: Store | null, value: string | null): boolean {
  return value !== null && ownValues(store).includes(value);
}

// The step a page load (or the builder coming back after another page)
// opens on: this tab's own history entry wins; otherwise e=1 / e=pitch
// on a lineup this tab made; otherwise a lineup is one someone sent.
export function openingStep({
  entry,
  edit,
  lineup,
  own,
}: {
  entry: Entry | null;
  // The address's e=.
  edit: string | null;
  // Whether the address holds a lineup that decodes.
  lineup: boolean;
  own: boolean;
}): Step {
  if (!lineup) return 'paste';
  if (entry) return entry.step;
  if (own && edit === 'pitch') return 'pitch';
  if (own && edit === '1') return 'check';
  return 'shared';
}
