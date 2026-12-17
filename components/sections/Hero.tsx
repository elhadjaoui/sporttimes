'use client';

import { useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import BetaButton from '@/components/ui/BetaButton';
import MagneticButton from '@/components/ui/MagneticButton';
import ScrollIndicator from '@/components/ui/ScrollIndicator';
import { getLenis } from '@/hooks/useLenis';
import { SHOWS_3D, useMediaQuery } from '@/hooks/useMediaQuery';
import type { Dictionary } from '@/lib/i18n';
import { scrollState } from '@/lib/scrollState';
import { splitHeadline } from '@/lib/splitHeadline';

const HeroScene = dynamic(() => import('@/components/three/HeroScene'), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 flex items-center justify-center">
      <span className="block h-2 w-2 rounded-full bg-lime animate-pulse" />
    </div>
  ),
});

// The entrance hides the hero and plays it back in. On slow phones the
// server-rendered hero has already been readable for over a second when
// this script runs, so replaying it would make the text vanish and return.
const ENTRANCE_GRACE_MS = 500;
let heroMountedBefore = false;

function heroAlreadyRead(): boolean {
  const firstMount = !heroMountedBefore;
  heroMountedBefore = true;
  // After an in-app navigation the hero is new on screen, so animate it.
  // (The page was loaded elsewhere if the load's path isn't this one.)
  const nav = performance.getEntriesByType('navigation')[0];
  if (
    !firstMount ||
    !nav ||
    new URL(nav.name).pathname !== window.location.pathname
  )
    return false;
  const fcp = performance.getEntriesByName('first-contentful-paint')[0];
  return !!fcp && performance.now() - fcp.startTime > ENTRANCE_GRACE_MS;
}

// Interpolate between ink (F5F5F0) and lime (D4FF3A) based on proximity (0..1)
function interpolateColor(t: number): string {
  const ink = [0xf5, 0xf5, 0xf0];
  const lime = [0xd4, 0xff, 0x3a];
  const r = Math.round(ink[0] * (1 - t) + lime[0] * t);
  const g = Math.round(ink[1] * (1 - t) + lime[1] * t);
  const b = Math.round(ink[2] * (1 - t) + lime[2] * t);
  return `rgb(${r}, ${g}, ${b})`;
}

export default function Hero({ t }: { t: Dictionary['hero'] }) {
  const rootRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const shows3D = useMediaQuery(SHOWS_3D);

  useEffect(() => {
    if (!rootRef.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const skipEntrance = heroAlreadyRead();
    const ctx = gsap.context(() => {
      if (!skipEntrance) {
        gsap.set('.hero-line .line-inner', { yPercent: 100 });
        gsap.set('.hero-fade', { opacity: 0, y: 16 });

        const tl = gsap.timeline({ delay: 0.2 });
        tl.to('.hero-line .line-inner', {
          yPercent: 0,
          duration: 0.9,
          ease: 'expo.out',
          stagger: 0.08,
        }).to(
          '.hero-fade',
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: 'power3.out',
            stagger: 0.08,
          },
          '-=0.5'
        );
      }

      // Scroll-scrubbed camera dolly — true desktop only (≥1280px).
      // Tablet + phone drop the scrub to avoid jank / pin lock-in.
      ScrollTrigger.matchMedia({
        '(min-width: 1280px)': () => {
          ScrollTrigger.create({
            trigger: rootRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 1,
            onUpdate: (self) => {
              scrollState.heroProgress = self.progress;
            },
          });
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  // Slow fade-in of the 3D scene from black — fires once on mount now that
  // the Preloader has been removed (no more `preloader-done` event to wait on).
  useEffect(() => {
    if (!sceneRef.current) return;
    const el = sceneRef.current;
    el.style.opacity = '0';
    gsap.to(el, {
      opacity: 1,
      duration: 1.8,
      ease: 'power2.out',
      delay: 0.3,
    });
  }, []);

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
          const dx = cx - lx;
          const dy = cy - ly;
          const dist = Math.sqrt(dx * dx + dy * dy);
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

  const scrollToHow = () => {
    const target = document.getElementById('how-it-works');
    if (!target) return;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(target, { duration: 1.4 });
    else target.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      ref={rootRef}
      id="top"
      data-progress-section
      data-progress-label={t.progressLabel}
      data-palette="hero"
      className="relative h-screen w-full overflow-hidden"
    >
      {/* 3D scene — the edge facing the text softly masked so the pitch dissolves
          into the section bg instead of meeting it at a hard boundary. */}
      <div
        ref={sceneRef}
        className="absolute inset-y-0 end-0 w-full md:w-[55%] z-0 rtl:[--hero-mask-x:to_left]"
        style={{
          WebkitMaskImage:
            'linear-gradient(var(--hero-mask-x, to right), transparent 0%, black 14%, black 90%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 6%, black 94%, transparent 100%)',
          maskImage:
            'linear-gradient(var(--hero-mask-x, to right), transparent 0%, black 14%, black 90%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 6%, black 94%, transparent 100%)',
          WebkitMaskComposite: 'source-in',
          maskComposite: 'intersect',
        }}
      >
        {/* Phones skip the 3D pitch (see SHOWS_3D); Three.js never loads there. */}
        {shows3D && <HeroScene />}
        {/* Radial darken near the edges — no horizontal axis, no seam */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 50% 55%, rgba(5,5,5,0) 0%, rgba(5,5,5,0.25) 75%, rgba(5,5,5,0.6) 100%)',
          }}
        />
      </div>

      {/* Foreground content — clean left stack, nothing on the right.
          IMPORTANT: outer grid is pointer-events-none so canvas under it
          stays interactive; the actual content column re-enables events. */}
      <div className="relative z-20 h-full grid-12 pointer-events-none">
        <div className="col-span-12 xl:col-start-1 xl:col-span-7 h-full flex flex-col justify-center pt-24 pb-24 pointer-events-auto">
          <div
            className="hero-fade mono-eyebrow mb-5 md:mb-7 group inline-flex items-center gap-3 cursor-default"
          >
            <span className="block h-px w-6 bg-lime/60 transition-all duration-500 group-hover:w-12 group-hover:bg-lime" />
            <span className="transition-colors duration-500 group-hover:text-lime">
              {t.eyebrow}
            </span>
          </div>

          <h1 className="hero-headline headline-display uppercase text-ink text-[clamp(1.5rem,9.2vw,4.5rem)] xl:text-[clamp(2.25rem,5vw,4.5rem)] mb-5 xl:mb-6">
            {t.headline.map((line, i) => (
              <span
                key={i}
                className="mask-line hero-line line-hover cursor-default"
              >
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

          <p className="hero-fade font-body font-semibold text-ink text-lg md:text-xl leading-snug max-w-[46ch] mb-3">
            {t.subheadline}
          </p>

          <p className="hero-fade font-body text-ink/65 text-base md:text-lg leading-snug max-w-[46ch] mb-9">
            {t.lede}
          </p>

          <div className="hero-fade flex flex-col xl:flex-row xl:flex-wrap items-stretch xl:items-center gap-3 w-full xl:w-auto">
            <BetaButton location="hero" label={t.joinBeta} />
            <MagneticButton
              variant="ghost"
              href="#how-it-works"
              onClick={scrollToHow}
            >
              {t.seeHow}
            </MagneticButton>
          </div>

          <p className="hero-fade font-body text-ink/65 text-sm mt-4">
            {t.android.before}{' '}
            <a
              href="#download"
              className="text-lime underline underline-offset-2"
            >
              {t.android.link}
            </a>
            {t.android.after}
          </p>
        </div>
      </div>

      {/* Bottom-end scroll indicator — desktop only */}
      <div className="hidden xl:block absolute z-20 bottom-6 xl:bottom-10 end-6 xl:end-10 hero-fade pointer-events-none">
        <ScrollIndicator label={t.scroll} />
      </div>
    </section>
  );
}
