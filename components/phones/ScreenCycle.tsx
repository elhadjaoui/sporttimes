'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';

const HOLD_MS = 2800;

// App screenshots shown one after another in a phone screen, each sliding
// in over the last. Fills a PhoneMockup screen. The images are decorative:
// the phone around them carries the description (role="img").
export default function ScreenCycle({
  shots,
  still = 0,
  priority = false,
}: {
  shots: readonly string[];
  // The screen held for reduced motion.
  still?: number;
  // Load the first screen early: it is in the first view.
  priority?: boolean;
}) {
  const [active, setActive] = useState(0);
  // The other shots mount after the first paint, so they don't compete
  // with the first image.
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setActive(still);
      return;
    }
    const timer = window.setInterval(
      () => setActive((i) => (i + 1) % shots.length),
      HOLD_MS
    );
    return () => window.clearInterval(timer);
  }, [shots.length, still]);

  return (
    <div className="screen-cycle">
      {(mounted ? shots : shots.slice(0, 1)).map((src, i) => (
        <Image
          key={src}
          src={src}
          alt=""
          fill
          sizes="(min-width: 1536px) 300px, (min-width: 1280px) 270px, min(64vw, 250px)"
          priority={priority && i === 0}
          className={i === active ? 'screen-cycle-shot is-active' : 'screen-cycle-shot'}
        />
      ))}
      {/* Global: next/image renders the <img>, out of styled-jsx's scope. */}
      <style jsx global>{`
        .screen-cycle {
          position: absolute;
          inset: 0;
          overflow: hidden;
          background: #000;
        }
        .screen-cycle-shot {
          object-fit: contain;
          object-position: top;
          opacity: 0;
          transform: translateY(6%) scale(0.98);
          transition: opacity 500ms ease, transform 700ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .screen-cycle-shot.is-active {
          opacity: 1;
          transform: none;
        }
      `}</style>
    </div>
  );
}
