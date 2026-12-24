'use client';

import { useEffect, useRef, type RefObject } from 'react';
import { getLenis } from '@/lib/lenisInstance';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// The control the visitor last pressed or focused: the one that opened the
// dialog, for focus to go back to. Safari and Firefox on a Mac don't focus
// a button that is clicked, so after a mouse click document.activeElement
// is the body. Recorded from the start (capture phase), since the language
// sheet mounts already open, after the press that opened it.
let opener: HTMLElement | null = null;
if (typeof document !== 'undefined') {
  const record = (e: Event) => {
    const el = e.target instanceof Element ? e.target.closest<HTMLElement>(FOCUSABLE) : null;
    if (el) opener = el;
  };
  document.addEventListener('pointerdown', record, true);
  document.addEventListener('focusin', record, true);
}

// While `open`, the element behind `ref` behaves as a modal dialog: focus
// moves into it and Tab cycles inside it, Escape calls `onClose`, and the
// page behind it stops scrolling. When it closes, focus goes back to the
// control that opened it. Used by the phone menu and the language sheet
// (Nav.tsx).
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

    const active = document.activeElement;
    const previous =
      opener?.isConnected && !node.contains(opener)
        ? opener
        : active instanceof HTMLElement && active !== document.body
          ? active
          : null;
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
