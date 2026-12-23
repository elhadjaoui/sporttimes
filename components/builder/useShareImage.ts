'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { SETTLE_MS } from './builderHistory';
import { ImageCache } from './imageCache';

// Any touch screen gets the share sheet, including an iPad with a
// trackpad; computers with only a mouse download the image. The button's
// words switch on the same query (Builder.module.css, .onTouch/.onMouse).
export const touchScreen = () => window.matchMedia('(any-pointer: coarse)').matches;

// How long a downloaded image's address stays valid: long enough for a
// slow browser to start saving it.
const REVOKE_MS = 40_000;

function download(blob: Blob, name: string) {
  const href = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = href;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(href), REVOKE_MS);
}

const errorName = (error: unknown) => (error instanceof Error ? error.name : '');

// What sharing the image did. 'tap-again': the image came in after the
// browser stopped honouring the tap (it is ready now, so the next tap
// shares at once). 'closed': the share sheet was dismissed.
export type ShareOutcome = 'shared' | 'downloaded' | 'closed' | 'tap-again' | 'failed' | 'busy';

// The lineup's image (`path`, from lineupImagePath; null on the Link tab)
// and Share. A phone's share sheet only opens within a moment of the tap,
// so on touch screens the image is fetched ahead: once the lineup has
// settled (SETTLE_MS, as the address does) and again after every change,
// cancelling the one for the lineup it moved past. Elsewhere it is
// fetched when the pointer or focus reaches Share (prefetch).
export function useShareImage(path: string | null) {
  const [cache] = useState(() => new ImageCache((url, init) => fetch(url, init)));
  const busy = useRef(false);

  useEffect(() => {
    if (!path) return;
    const timer = window.setTimeout(() => {
      cache.settle(path);
      if (touchScreen()) cache.load(path).catch(() => {});
    }, SETTLE_MS);
    return () => window.clearTimeout(timer);
  }, [cache, path]);

  useEffect(() => () => cache.dispose(), [cache]);

  const prefetch = useCallback(() => {
    if (path) cache.load(path).catch(() => {});
  }, [cache, path]);

  // The image to the share sheet on touch screens where files can be
  // shared; downloaded otherwise. `onWait` runs when the image isn't in
  // yet ("Making the image…").
  const share = useCallback(
    async (name: string, onWait: () => void): Promise<ShareOutcome> => {
      if (!path) return 'failed';
      if (busy.current) return 'busy';
      busy.current = true;
      try {
        // Ready: no waiting between the tap and share(), so the browser
        // still counts it as the tap's.
        let blob = cache.peek(path);
        if (!blob) {
          onWait();
          try {
            blob = await cache.load(path, { keep: true });
          } catch {
            return 'failed';
          }
        }
        const file = new File([blob], name, { type: 'image/png' });
        if (touchScreen() && navigator.canShare?.({ files: [file] })) {
          try {
            await navigator.share({ files: [file] });
            return 'shared';
          } catch (error) {
            const reason = errorName(error);
            if (reason === 'AbortError') return 'closed';
            if (reason === 'NotAllowedError') return 'tap-again';
          }
        }
        download(blob, name);
        return 'downloaded';
      } finally {
        busy.current = false;
      }
    },
    [cache, path]
  );

  return { prefetch, share };
}
