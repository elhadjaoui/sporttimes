'use client';

import { useEffect, useRef, useState } from 'react';
import Receipt from '@/components/sections/Receipt';
import type { Dictionary } from '@/lib/i18n';

// ===================================================================
//  Problem — from group chat to community, as two receipts.
//
//  Copy on the left, the white group-chat receipt and the lime community
//  receipt overlapping on the right (stacked on a phone). Each receipt
//  prints in once, when it scrolls into view, and the group chat's 47
//  messages count up as it does. The server render and reduced motion
//  show both, printed. From 1024px the group-chat receipt pokes up across
//  the section's top edge into the bottom of the hero (the section is the
//  first sheet laid over it, see .sheets in app/globals.css).
// ===================================================================

type Print = 'static' | 'armed' | 'printed';

export default function Problem({ t }: { t: Dictionary['problem'] }) {
  const chatRef = useRef<HTMLDivElement>(null);
  const appRef = useRef<HTMLDivElement>(null);
  const [chat, setChat] = useState<Print>('static');
  const [app, setApp] = useState<Print>('static');

  useEffect(() => {
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (rm.matches || typeof IntersectionObserver === 'undefined') return;
    setChat('armed');
    setApp('armed');
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          (e.target === chatRef.current ? setChat : setApp)('printed');
          io.unobserve(e.target);
        }
      },
      // A little above the bottom edge: the group-chat receipt already
      // peeks into the first screen, and prints once the page moves.
      { threshold: 0.2, rootMargin: '0px 0px -12% 0px' }
    );
    if (chatRef.current) io.observe(chatRef.current);
    if (appRef.current) io.observe(appRef.current);
    return () => io.disconnect();
  }, []);

  return (
    <section
      id="problem"
      data-progress-section
      data-progress-label={t.progressLabel}
      data-palette="hero"
      className="problem sec-paper"
    >
      <div className="problem-inner">
        <div className="problem-copy" data-reveal>
          <div className="mono-eyebrow">{t.label}</div>
          <h2 className="problem-headline headline-display">
            {t.headline.before}
            <em>{t.headline.accent}</em>
          </h2>
          <p className="problem-sub">{t.sub}</p>
        </div>
        <div className="problem-receipts">
          <div
            ref={chatRef}
            className="problem-slot problem-slot-chat"
            data-print={chat}
          >
            <Receipt text={t.chat} tone="paper" count={chat === 'printed'} />
          </div>
          <div
            ref={appRef}
            className="problem-slot problem-slot-app"
            data-print={app}
          >
            <Receipt text={t.app} tone="lime" />
          </div>
        </div>
      </div>
      <style jsx>{`
        /* The tilted receipts never widen the page; the one poking out of
           the top stays whole. */
        .problem {
          position: relative;
          overflow-x: clip;
        }
        .problem-inner {
          --pad-top: clamp(5rem, 10vh, 8rem);
          max-width: 1240px;
          margin: 0 auto;
          padding: var(--pad-top) clamp(20px, 4vw, 64px);
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 56px;
          align-items: center;
        }
        .problem-copy {
          display: flex;
          flex-direction: column;
          gap: 18px;
        }
        .problem-headline {
          margin: 0;
          font-size: clamp(2.6rem, 11vw, 4rem);
                }
        .problem-sub {
          margin: 0;
          max-width: 470px;
          font-family: var(--font-body), Inter, sans-serif;
          font-size: 18px;
          line-height: 1.55;
          color: rgba(11, 11, 11, 0.7);
        }
        .problem-receipts {
          display: flex;
          flex-direction: column;
          padding-bottom: 14px;
        }
        .problem-slot {
          width: min(300px, 88%);
          filter: drop-shadow(0 24px 30px rgba(11, 11, 11, 0.18));
          transition:
            opacity 700ms cubic-bezier(0.22, 0.61, 0.36, 1),
            transform 700ms cubic-bezier(0.22, 0.61, 0.36, 1);
        }
        .problem-slot-chat {
          align-self: flex-start;
          transform: rotate(-4deg);
          position: relative;
          z-index: 1;
        }
        .problem-slot-app {
          align-self: flex-end;
          margin-top: -6px;
          transform: rotate(3deg);
          position: relative;
          z-index: 2;
        }
        .problem-slot[data-print='armed'] {
          opacity: 0;
          transition: none;
        }
        .problem-slot-chat[data-print='armed'] {
          transform: translateY(-36px) rotate(-4deg);
        }
        .problem-slot-app[data-print='armed'] {
          transform: translateY(-36px) rotate(3deg);
        }
        @media print {
          .problem-slot-chat[data-print='armed'] {
            opacity: 1;
            transform: rotate(-4deg);
          }
          .problem-slot-app[data-print='armed'] {
            opacity: 1;
            transform: rotate(3deg);
          }
        }
        @media (min-width: 1024px) {
          .problem-inner {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr);
            gap: 40px;
          }
          .problem-headline {
            font-size: clamp(3.6rem, 6.2vw, 5.25rem);
          }
          .problem-slot {
            width: min(300px, 62%);
          }
          /* The receipts hang from the top: the group chat on the outer
             side, its top above the section's edge (20px, then 64px from
             1280px, where it clears the hero's phones); the community one
             below it, on the inner side. Arabic mirrors the tilts too. */
          .problem-receipts {
            --poke: 20px;
            align-self: start;
            margin-top: calc(-1 * var(--pad-top) - var(--poke));
          }
          .problem-slot-chat {
            align-self: flex-end;
          }
          .problem-slot-app {
            align-self: flex-start;
            margin-top: -4px;
          }
          :global(html[dir='rtl']) .problem-slot-chat {
            transform: rotate(4deg);
          }
          :global(html[dir='rtl']) .problem-slot-app {
            transform: rotate(-3deg);
          }
          :global(html[dir='rtl']) .problem-slot-chat[data-print='armed'] {
            transform: translateY(-36px) rotate(4deg);
          }
          :global(html[dir='rtl']) .problem-slot-app[data-print='armed'] {
            transform: translateY(-36px) rotate(-3deg);
          }
        }
        @media (min-width: 1280px) {
          .problem-receipts {
            --poke: 64px;
          }
        }
      `}</style>
    </section>
  );
}
