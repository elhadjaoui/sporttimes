"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

// Each screen holds this long before the next one comes in.
const HOLD_MS = 3000;

// App screenshots shown one after another in a phone screen: the next one
// rises in and fades over the last, which fades out where it is. Fills a
// PhoneMockup screen. The images are decorative: the phone around them
// carries the description (role="img").
export default function ScreenCycle({
  shots,
  still = 0,
  priority = false,
  sizes = "200px",
  delay = 0,
}: {
  shots: readonly string[];
  // The screen held for reduced motion.
  still?: number;
  // Load the first screen early: it is in the first view.
  priority?: boolean;
  // The screen's rendered width, for next/image.
  sizes?: string;
  // Milliseconds before the first hold starts (an entrance animation).
  delay?: number;
}) {
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  // The other shots mount after the first paint, so they don't compete
  // with the first image, and only when they will be shown: reduced motion
  // holds one screen and never downloads the rest.
  const [cycling, setCycling] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setActive(still);
      return;
    }
    setCycling(true);
    // The screens turn only while the phone is on screen and the tab is
    // visible; a hold is never cut short, it just waits.
    let timer: number | undefined;
    let start: number | undefined;
    let onScreen = true;
    const tick = () => setActive((i) => (i + 1) % shots.length);
    const stop = () => {
      window.clearTimeout(start);
      window.clearInterval(timer);
      start = timer = undefined;
    };
    const play = (wait: number) => {
      stop();
      start = window.setTimeout(() => {
        timer = window.setInterval(tick, HOLD_MS);
      }, wait);
    };
    const sync = (wait = 0) => {
      if (onScreen && !document.hidden) {
        if (start === undefined && timer === undefined) play(wait);
      } else {
        stop();
      }
    };
    const el = root.current;
    const observer = el
      ? new IntersectionObserver(([entry]) => {
          onScreen = entry.isIntersecting;
          sync(HOLD_MS);
        })
      : null;
    if (el && observer) observer.observe(el);
    const onVisibility = () => sync(HOLD_MS);
    document.addEventListener("visibilitychange", onVisibility);
    play(delay);
    return () => {
      stop();
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [shots.length, still, delay]);

  return (
    <div ref={root} className="screen-cycle">
      {shots.map(
        (src, i) =>
          (cycling || i === 0 || i === active) && (
            <Image
              key={src}
              src={src}
              alt=""
              fill
              sizes={sizes}
              priority={priority && i === 0}
              className={
                i === active
                  ? "screen-cycle-shot is-active"
                  : "screen-cycle-shot"
              }
            />
          ),
      )}
      {/* Global: next/image renders the <img>, out of styled-jsx's scope. */}
      <style jsx global>{`
        .screen-cycle {
          position: absolute;
          inset: 0;
          overflow: hidden;
          background: #000;
        }
        /* Leaving: fades out in place, then drops back for its next entrance.
           Each shot keeps its own layer, so a change of screen never repaints
           it: the later screens first paint at opacity 0, and without a
           repaint they never count as a new, later Largest Contentful Paint
           (the first screen stays the LCP). */
        .screen-cycle-shot {
          object-fit: contain;
          object-position: top;
          opacity: 0;
          transform: translateY(4%);
          transition:
            opacity 540ms ease,
            transform 0s linear 540ms;
          will-change: opacity, transform;
        }
        /* Arriving: rises and fades in over the screen it replaces. */
        .screen-cycle-shot.is-active {
          z-index: 1;
          opacity: 1;
          transform: none;
          transition:
            opacity 540ms ease,
            transform 540ms ease;
        }
      `}</style>
    </div>
  );
}
