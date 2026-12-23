'use client';

import { useEffect, useRef, type RefObject } from 'react';
import { getLenis } from '@/hooks/useLenis';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// While `open`, the element behind `ref` behaves as a modal dialog: focus
// moves into it and Tab cycles inside it, Escape calls `onClose`, and the
// page behind it stops scrolling. When it closes, focus goes back to where
// it was. Used by the phone menu and the language sheet (Nav.tsx).
export function useModal(
  ref: RefObject<HTMLElement>,
  open: boolean,
  onClose: () => void
) {
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const node = ref.current;
    if (!open || !node) return;

    const previous =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const focusables = () =>
      Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.getClientRects().length > 0
      );
    (focusables()[0] ?? node).focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close.current();
        return;
      }
      if (e.key !== 'Tab') return;
      const items = focusables();
      if (items.length === 0) {
        e.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      const outside = !node.contains(active);
      if (e.shiftKey && (active === first || outside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || outside)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);

    const lenis = getLenis();
    lenis?.stop();
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKey);
      lenis?.start();
      root.style.overflow = overflow;
      previous?.focus({ preventScroll: true });
    };
  }, [open, ref]);
}
