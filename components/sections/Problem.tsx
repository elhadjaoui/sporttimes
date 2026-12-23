'use client';

import { useEffect, useRef, useState } from 'react';
import Receipt from '@/components/sections/Receipt';
import type { Dictionary } from '@/lib/i18n';

// ===================================================================
//  Problem — from group chat to community, as two receipts.
//
//  Copy on the left, the cream group-chat receipt and the lime community
//  receipt overlapping on the right (stacked on a phone). Each receipt
//  prints in once, when it scrolls into view. The server render and
//  reduced motion show both, printed.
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
      { threshold: 0.2 }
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
      data-palette="problem"
      className="problem"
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
            <Receipt text={t.chat} tone="paper" />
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
        .problem {
          position: relative;
          overflow: hidden;
        }
        .problem-inner {
          max-width: 1240px;
          margin: 0 auto;
          padding: clamp(5rem, 10vh, 8rem) clamp(20px, 4vw, 64px);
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
          color: var(--ink, #f5f5f0);
        }
        .problem-sub {
          margin: 0;
          max-width: 470px;
          font-family: var(--font-body), Inter, sans-serif;
          font-size: 18px;
          line-height: 1.55;
          color: rgba(245, 245, 240, 0.66);
        }
        .problem-receipts {
          display: flex;
          flex-direction: column;
          padding-bottom: 14px;
        }
        .problem-slot {
          width: min(300px, 88%);
          filter: drop-shadow(0 30px 40px rgba(0, 0, 0, 0.5));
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
          .problem-slot-app {
            margin-top: -4px;
          }
        }
      `}</style>
    </section>
  );
}
