import { describe, expect, it } from 'vitest';
import { ImageCache } from './imageCache';

// A fetch whose responses the test releases by hand.
function fakeFetch() {
  const calls: { path: string; signal: AbortSignal; resolve: (ok?: boolean) => void }[] = [];
  const fetcher = (path: string, { signal }: { signal: AbortSignal }) =>
    new Promise<Response>((resolve, reject) => {
      signal.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')));
      calls.push({
        path,
        signal,
        resolve: (ok = true) =>
          resolve(new Response(ok ? new Blob([path], { type: 'image/png' }) : null, { status: ok ? 200 : 500 })),
      });
    });
  return { calls, fetcher };
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('ImageCache', () => {
  it('fetches each image once and hands it over once it is in', async () => {
    const { calls, fetcher } = fakeFetch();
    const cache = new ImageCache(fetcher);
    const a = cache.load('/a');
    const again = cache.load('/a');
    expect(calls).toHaveLength(1);
    expect(cache.peek('/a')).toBeUndefined();
    calls[0].resolve();
    const blob = await a;
    expect(await again).toBe(blob);
    expect(cache.peek('/a')).toBe(blob);
    expect(await blob.text()).toBe('/a');
  });

  it('forgets a failed image, so the next try fetches it again', async () => {
    const { calls, fetcher } = fakeFetch();
    const cache = new ImageCache(fetcher);
    const a = cache.load('/a');
    calls[0].resolve(false);
    await expect(a).rejects.toThrow();
    cache.load('/a').catch(() => {});
    expect(calls).toHaveLength(2);
  });

  it('cancels images still on their way that the lineup has moved past', async () => {
    const { calls, fetcher } = fakeFetch();
    const cache = new ImageCache(fetcher);
    cache.load('/old').catch(() => {});
    cache.load('/new').catch(() => {});
    cache.settle('/new');
    expect(calls[0].signal.aborted).toBe(true);
    expect(calls[1].signal.aborted).toBe(false);
    // A later load of the old one starts again.
    cache.load('/old').catch(() => {});
    expect(calls).toHaveLength(3);
  });

  it('never cancels an image a share is waiting for, nor one already in', async () => {
    const { calls, fetcher } = fakeFetch();
    const cache = new ImageCache(fetcher);
    const kept = cache.load('/shared', { keep: true });
    cache.load('/ready').catch(() => {});
    calls[1].resolve();
    await flush();
    cache.settle('/other');
    expect(calls[0].signal.aborted).toBe(false);
    calls[0].resolve();
    await expect(kept).resolves.toBeInstanceOf(Blob);
    expect(cache.peek('/ready')).toBeInstanceOf(Blob);
  });

  it('a share takes over an image a prefetch started', async () => {
    const { calls, fetcher } = fakeFetch();
    const cache = new ImageCache(fetcher);
    cache.load('/a').catch(() => {});
    const shared = cache.load('/a', { keep: true });
    cache.settle('/b');
    expect(calls[0].signal.aborted).toBe(false);
    calls[0].resolve();
    await expect(shared).resolves.toBeInstanceOf(Blob);
  });

  it('keeps the last few images', async () => {
    const { calls, fetcher } = fakeFetch();
    const cache = new ImageCache(fetcher, 2);
    for (const path of ['/1', '/2', '/3']) cache.load(path).catch(() => {});
    calls.forEach((call) => call.resolve());
    await flush();
    expect(cache.peek('/1')).toBeUndefined();
    expect(cache.peek('/2')).toBeInstanceOf(Blob);
    expect(cache.peek('/3')).toBeInstanceOf(Blob);
  });

  it('cancels what nobody waits for when the step closes', () => {
    const { calls, fetcher } = fakeFetch();
    const cache = new ImageCache(fetcher);
    cache.load('/a').catch(() => {});
    cache.load('/b', { keep: true }).catch(() => {});
    cache.dispose();
    expect(calls[0].signal.aborted).toBe(true);
    expect(calls[1].signal.aborted).toBe(false);
  });
});
