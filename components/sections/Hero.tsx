'use client';

import { useEffect, useRef } from 'react';
import ScreenCycle from '@/components/phones/ScreenCycle';
import CtaGroup from '@/components/ui/CtaGroup';
import PhoneMockup from '@/components/ui/PhoneMockup';
import type { Dictionary } from '@/lib/i18n';
import { splitHeadline } from '@/lib/splitHeadline';

// The app's own screens, in the order of the subheadline: the match is
// published, the lineup fills, the lineup goes to the group chat. Replace
// the files in public/screens to update them.
const SHOTS = [
  '/screens/match-created.jpeg',
  '/screens/lineup.jpeg',
  '/screens/share-lineup.jpeg',
] as const;
// Reduced motion holds the lineup.
const STILL = 1;

// Interpolate between ink (F5F5F0) and lime (D4FF3A) based on proximity (0..1)
function interpolateColor(t: number): string {
  const ink = [0xf5, 0xf5, 0xf0];
  const lime = [0xd4, 0xff, 0x3a];
  const r = Math.round(ink[0] * (1 - t) + lime[0] * t);
  const g = Math.round(ink[1] * (1 - t) + lime[1] * t);
  const b = Math.round(ink[2] * (1 - t) + lime[2] * t);
  return `rgb(${r}, ${g}, ${b})`;
}

// The first screen: the promise beside the product. The text is readable
// at first paint; nothing hides it for an entrance. The phone floats over
// a lime glow and cycles through the app's real screens. It sits right of
// the text on desktop and under the buttons on a phone.
export default function Hero({
  t,
  cta,
  builderPath,
}: {
  t: Dictionary['hero'];
  cta: Dictionary['cta'];
  builderPath: string;
}) {
  const rootRef = useRef<HTMLElement>(null);

  // Proximity-based hover on headline letters. The nearer the cursor, the
  // more lime the letter, and the more it lifts.
  useEffect(() => {
    if (!rootRef.current) return;
    const lines = Array.from(
      rootRef.current.querySelectorAll<HTMLElement>('.line-hover')
    );
    if (lines.length === 0) return;

    const RADIUS = 110; // px — field of influence around cursor
    const cleanups: Array<() => void> = [];

    lines.forEach((line) => {
      const letters = Array.from(
        line.querySelectorAll<HTMLElement>('.letter')
      );
      // Arabic lines hold words, not letters: a word lights up from
      // anywhere over it. Single letters measure from their centre.
      const isWord = letters.map((l) => (l.textContent ?? '').length > 1);

      const onMove = (e: MouseEvent) => {
        const cx = e.clientX;
        const cy = e.clientY;
        letters.forEach((letter, k) => {
          const r = letter.getBoundingClientRect();
          const lx = isWord[k]
            ? Math.min(Math.max(cx, r.left), r.right)
            : r.left + r.width / 2;
          const ly = r.top + r.height / 2;
          const dist = Math.hypot(cx - lx, cy - ly);
          const t = Math.max(0, 1 - dist / RADIUS);
          // Smooth the response a bit (easeOutQuad)
          const p = 1 - (1 - t) * (1 - t);
          letter.style.color = interpolateColor(p);
          letter.style.transform = `translateY(${(-8 * p).toFixed(2)}px)`;
          letter.style.transition = 'none';
        });
      };

      const onLeave = () => {
        letters.forEach((letter) => {
          letter.style.transition =
            'color 0.35s ease-out, transform 0.35s ease-out';
          letter.style.color = '';
          letter.style.transform = '';
        });
      };

      line.addEventListener('mousemove', onMove);
      line.addEventListener('mouseleave', onLeave);
      cleanups.push(() => {
        line.removeEventListener('mousemove', onMove);
        line.removeEventListener('mouseleave', onLeave);
      });
    });

    return () => cleanups.forEach((c) => c());
  }, []);

  return (
    <section
      ref={rootRef}
      id="top"
      data-progress-section
      data-progress-label={t.progressLabel}
      data-palette="hero"
      className="relative w-full overflow-hidden flex items-center"
      style={{
        minHeight: '100svh',
        paddingTop: 'clamp(6.5rem, 14vh, 9rem)',
        paddingBottom: 'clamp(3rem, 8vh, 5rem)',
      }}
    >
      <div className="grid-12 items-center gap-y-12">
        <div className="col-span-12 xl:col-span-7">
          <div className="mono-eyebrow mb-5 md:mb-7 group inline-flex items-center gap-3 cursor-default">
            <span className="block h-px w-6 bg-lime/60 transition-all duration-500 group-hover:w-12 group-hover:bg-lime" />
            <span className="transition-colors duration-500 group-hover:text-lime">
              {t.eyebrow}
            </span>
          </div>

          <h1 className="headline-display uppercase text-ink text-[clamp(1.5rem,9.2vw,4.5rem)] xl:text-[clamp(2.25rem,5vw,4.5rem)] mb-5 xl:mb-6">
            {t.headline.map((line, i) => (
              <span key={i} className="mask-line line-hover cursor-default">
                <span className="line-inner whitespace-nowrap">
                  {splitHeadline(line).map((char, j) => (
                    <span key={j} className="letter">
                      {char === ' ' ? '\u00A0' : char}
                    </span>
                  ))}
                </span>{' '}
              </span>
            ))}
          </h1>

          <p className="font-body font-semibold text-ink text-lg md:text-xl leading-snug max-w-[46ch] mb-9">
            {t.subheadline}
          </p>

          <CtaGroup t={cta} location="hero" builderPath={builderPath} />
        </div>

        <div className="col-span-12 xl:col-start-8 xl:col-span-5 flex justify-center">
          <div className="hero-stage">
            <div className="hero-glow" aria-hidden />
            <div
              role="img"
              aria-label={t.phoneLabel}
              className="hero-phone w-[min(78vw,300px)] xl:w-[340px] 2xl:w-[390px]"
            >
              <PhoneMockup>
                <ScreenCycle shots={SHOTS} still={STILL} priority />
              </PhoneMockup>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .hero-stage {
          position: relative;
          display: flex;
          justify-content: center;
        }
        .hero-glow {
          position: absolute;
          inset: -18% -40%;
          background: radial-gradient(
            closest-side,
            rgba(212, 255, 58, 0.3),
            rgba(212, 255, 58, 0) 72%
          );
          filter: blur(30px);
          pointer-events: none;
          animation: hero-glow 7s ease-in-out infinite;
        }
        .hero-phone {
          position: relative;
          animation: hero-float 6s ease-in-out infinite;
        }
        @keyframes hero-float {
          0%,
          100% {
            transform: translateY(0) rotate(-2deg);
          }
          50% {
            transform: translateY(-12px) rotate(-0.5deg);
          }
        }
        @keyframes hero-glow {
          0%,
          100% {
            opacity: 0.7;
            transform: scale(1);
          }
          50% {
            opacity: 1;
            transform: scale(1.06);
          }
        }
      `}</style>
    </section>
  );
}
