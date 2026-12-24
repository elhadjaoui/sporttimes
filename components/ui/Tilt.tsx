'use client';

import { useRef, type PointerEvent, type ReactNode } from 'react';

// Furthest the card turns, either way, in degrees.
const MAX_DEG = 4;

// Turns a card a few degrees towards the mouse while it is over it. This
// box itself never moves (it measures the pointer and keeps the hit area
// still); it marks itself `data-tilt` and sets --tilt-x / --tilt-y, and the
// card's CSS does the rest (.guide-tilt in app/globals.css: the poster
// turns, the card lifts). Mouse and trackpad only; the CSS leaves it still
// under reduced motion.
export default function Tilt({ className, children }: { className?: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const node = box.current;
    if (!node || e.pointerType !== 'mouse') return;
    const { clientX, clientY } = e;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const r = node.getBoundingClientRect();
      if (!r.width || !r.height) return;
      // -0.5 … 0.5 from the card's centre.
      const x = Math.min(0.5, Math.max(-0.5, (clientX - r.left) / r.width - 0.5));
      const y = Math.min(0.5, Math.max(-0.5, (clientY - r.top) / r.height - 0.5));
      node.dataset.tilt = '';
      node.style.setProperty('--tilt-x', `${(-y * 2 * MAX_DEG).toFixed(2)}deg`);
      node.style.setProperty('--tilt-y', `${(x * 2 * MAX_DEG).toFixed(2)}deg`);
    });
  };

  const onLeave = () => {
    const node = box.current;
    cancelAnimationFrame(frame.current);
    if (!node) return;
    delete node.dataset.tilt;
    node.style.removeProperty('--tilt-x');
    node.style.removeProperty('--tilt-y');
  };

  return (
    <div ref={box} className={className} onPointerMove={onMove} onPointerLeave={onLeave}>
      {children}
    </div>
  );
}
