'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Receipt from '@/components/sections/Receipt';
import type { Dictionary } from '@/lib/i18n';

// ===================================================================
//  Problem — what one match costs a community, as two receipts.
//
//  pinned  (desktop, motion): the stage pins; the scroll prints the
//          group chat's long receipt, stamps its total, tears it off,
//          then prints the short SPORTTIMES receipt in its place.
//  stacked (phone, motion): no pin; each receipt prints as it scrolls in.
//  static  (server render, reduced motion): both receipts, printed.
//
//  Only transform, opacity and clip-path move, all driven by GSAP.
// ===================================================================

type Mode = 'static' | 'pinned' | 'stacked';

// Prints a receipt from `at` over `duration` (timeline units): the paper
// unrolls from the top while each line appears in turn.
function print(
  tl: gsap.core.Timeline,
  slot: HTMLElement,
  at: number,
  duration: number
) {
  const paper = slot.querySelector('[data-receipt-paper]');
  const lines = slot.querySelectorAll('[data-receipt-line]');
  const each = duration * 0.2;
  const stagger =
    lines.length > 1 ? (duration - each) / (lines.length - 1) : 0;
  tl.fromTo(
    paper,
    { clipPath: 'inset(0% 0% 100% 0%)' },
    { clipPath: 'inset(0% 0% 0% 0%)', duration, ease: 'none' },
    at
  );
  tl.fromTo(
    lines,
    { opacity: 0, y: -4 },
    { opacity: 1, y: 0, duration: each, stagger, ease: 'none' },
    at
  );
}

// Lands the total like a rubber stamp.
function stamp(
  tl: gsap.core.Timeline,
  slot: HTMLElement,
  at: number,
  duration: number
) {
  tl.fromTo(
    slot.querySelector('[data-receipt-stamp]'),
    { opacity: 0, scale: 1.5 },
    { opacity: 1, scale: 1, duration, ease: 'back.out(2)' },
    at
  );
}

export default function Problem({ t }: { t: Dictionary['problem'] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const chatRef = useRef<HTMLDivElement>(null);
  const appRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>('static');

  useEffect(() => {
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mb = window.matchMedia('(max-width: 879px)');
    const update = () =>
      setMode(rm.matches ? 'static' : mb.matches ? 'stacked' : 'pinned');
    update();
    rm.addEventListener('change', update);
    mb.addEventListener('change', update);
    return () => {
      rm.removeEventListener('change', update);
      mb.removeEventListener('change', update);
    };
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    const chat = chatRef.current;
    const app = appRef.current;
    if (mode === 'static' || !stage || !chat || !app) return;
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      if (mode === 'stacked') {
        [chat, app].forEach((slot) => {
          const tl = gsap.timeline({
            scrollTrigger: { trigger: slot, start: 'top 80%', once: true },
          });
          print(tl, slot, 0, 1.4);
          stamp(tl, slot, 1.4, 0.35);
        });
        return;
      }

      // Pinned: one scrubbed timeline, 0 → 1 over the pinned scroll.
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: '+=1800',
          scrub: 1,
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
        },
      });
      print(tl, chat, 0, 0.5);
      stamp(tl, chat, 0.5, 0.08);
      // Tear: a jolt, then the receipt drops out of frame.
      tl.to(chat, { rotation: -2, duration: 0.02 }, 0.6);
      tl.to(
        chat,
        { yPercent: 120, rotation: 10, opacity: 0, duration: 0.1, ease: 'power2.in' },
        0.62
      );
      print(tl, app, 0.72, 0.2);
      stamp(tl, app, 0.93, 0.07);
    }, sectionRef);

    return () => ctx.revert();
  }, [mode]);

  return (
    <section
      ref={sectionRef}
      id="problem"
      data-progress-section
      data-progress-label={t.progressLabel}
      data-palette="problem"
      className={`problem problem--${mode}`}
    >
      <div ref={stageRef} className="problem-stage">
        <div className="problem-inner">
          <div className="problem-copy" data-reveal>
            <div className="problem-eyebrow">{t.eyebrow}</div>
            <h2 className="problem-headline">
              {t.headline.before}
              <span className="problem-accent">{t.headline.accent}</span>
              {t.headline.after}
            </h2>
            <p className="problem-sub">{t.sub}</p>
          </div>
          <div className="problem-receipts">
            <div ref={chatRef} className="problem-slot">
              <Receipt text={t.chat} tone="paper" />
            </div>
            <div ref={appRef} className="problem-slot">
              <Receipt text={t.app} tone="lime" />
            </div>
          </div>
        </div>
      </div>
      <style jsx>{`
        .problem {
          position: relative;
        }
        .problem-stage {
          position: relative;
          width: 100%;
          overflow: hidden;
        }
        .problem-inner {
          max-width: 1240px;
          margin: 0 auto;
          padding: clamp(6rem, 12vh, 10rem) clamp(20px, 4vw, 64px)
            clamp(5rem, 10vh, 8rem);
          display: flex;
          flex-direction: column;
          gap: clamp(40px, 6vh, 64px);
        }
        .problem--pinned .problem-inner {
          height: 100vh;
          padding-top: 0;
          padding-bottom: 0;
          display: grid;
          grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
          align-items: center;
          gap: clamp(32px, 5vw, 96px);
        }
        .problem-copy {
          display: flex;
          flex-direction: column;
          gap: clamp(20px, 3vh, 32px);
        }
        .problem-eyebrow {
          font-family: var(--font-mono), monospace;
          font-size: 12px;
          letter-spacing: 0.28em;
          text-transform: uppercase;
          color: var(--lime);
        }
        .problem-headline {
          font-family: var(--font-display), Inter, sans-serif;
          font-weight: 900;
          font-size: clamp(2rem, 4.4vw, 3.6rem);
          line-height: 1.05;
          letter-spacing: -0.03em;
          color: var(--ink, #f5f5f0);
          margin: 0;
          max-width: 16ch;
        }
        .problem-accent {
          color: var(--lime);
        }
        .problem-sub {
          font-family: var(--font-body), Inter, sans-serif;
          font-size: 17px;
          line-height: 1.55;
          color: rgba(245, 245, 240, 0.62);
          margin: 0;
          max-width: 42ch;
        }
        .problem-receipts {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          align-items: flex-start;
          gap: clamp(28px, 4vw, 56px);
        }
        .problem--stacked .problem-receipts {
          flex-direction: column;
          align-items: center;
        }
        .problem--pinned .problem-receipts {
          display: grid;
          justify-items: center;
          align-items: start;
        }
        .problem--pinned .problem-slot {
          grid-area: 1 / 1;
        }
        .problem-slot {
          filter: drop-shadow(0 24px 40px rgba(0, 0, 0, 0.45));
        }
      `}</style>
    </section>
  );
}
