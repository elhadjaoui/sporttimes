'use client';

import Image from 'next/image';
import PhoneMockup from '@/components/ui/PhoneMockup';
import type { Dictionary } from '@/lib/i18n';

// The app's own screens, one per step. Replace the files in public/screens
// to update them.
const SHOTS = [
  '/screens/publish_community.jpeg',
  '/screens/lineup.jpeg',
  '/screens/share-lineup.jpeg',
] as const;

// How it works in one screen: three small phones, side by side on desktop
// and a horizontal swipe on a phone.
export default function HowItWorks({ t }: { t: Dictionary['howItWorks'] }) {
  return (
    <section
      id="how-it-works"
      data-progress-section
      data-progress-label={t.progressLabel}
      data-palette="hero"
      className="relative"
      style={{ padding: 'clamp(5rem, 10vh, 8rem) 0' }}
    >
      <div className="grid-12" data-reveal>
        <div className="col-span-12 xl:col-start-2 xl:col-span-10" data-reveal-child>
          <div className="mono-eyebrow" style={{ marginBottom: 20 }}>
            {t.eyebrow}
          </div>
          <h2
            className="headline-display"
            style={{
              fontSize: 'clamp(2rem, 4.6vw, 3.4rem)',
              color: 'var(--ink)',
              lineHeight: 1.02,
              letterSpacing: '-0.03em',
            }}
          >
            {t.headline}
          </h2>
        </div>
      </div>

      {/* Focusable so the phone layout's sideways scroll works by
          keyboard; it stays a list (a region role would drop that). */}
      <ol
        className="hiw-steps"
        data-reveal
        tabIndex={0}
        aria-label={t.stepsLabel}
      >
        {t.steps.map((step, i) => (
          <li key={step.title} className="hiw-step" data-reveal-child>
            <div className="hiw-phone" role="img" aria-label={step.phone}>
              <PhoneMockup>
                <Image src={SHOTS[i]} alt="" fill sizes="280px" style={{ objectFit: 'cover' }} />
              </PhoneMockup>
            </div>
            <div className="hiw-num">{String(i + 1).padStart(2, '0')}</div>
            <h3 className="hiw-title">{step.title}</h3>
            <p className="hiw-body">{step.body}</p>
          </li>
        ))}
      </ol>

      <style jsx>{`
        .hiw-steps {
          list-style: none;
          max-width: 1200px;
          margin: clamp(2rem, 5vh, 3rem) auto 0;
          padding: 0 clamp(20px, 4vw, 64px);
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: clamp(24px, 4vw, 56px);
        }
        .hiw-steps:focus-visible {
          outline: 2px solid var(--lime);
          outline-offset: 4px;
        }
        .hiw-step {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
        }
        .hiw-phone {
          width: min(100%, 280px);
          margin-bottom: 24px;
          transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .hiw-step:hover .hiw-phone {
          transform: translateY(-6px);
        }
        .hiw-num {
          font-family: var(--font-mono), monospace;
          font-size: 12px;
          letter-spacing: 0.2em;
          color: var(--lime);
          margin-bottom: 10px;
        }
        .hiw-title {
          font-family: var(--font-display), Inter, sans-serif;
          font-weight: 900;
          font-size: 22px;
          line-height: 1.15;
          letter-spacing: -0.02em;
          color: var(--ink);
          margin: 0 0 6px;
        }
        .hiw-body {
          font-family: var(--font-body), Inter, sans-serif;
          font-size: 16px;
          line-height: 1.5;
          color: var(--muted);
          margin: 0;
        }
        @media (max-width: 879px) {
          .hiw-steps {
            display: flex;
            overflow-x: auto;
            scroll-snap-type: x mandatory;
            gap: 16px;
            padding: 0 20px 8px;
            scrollbar-width: none;
          }
          .hiw-steps::-webkit-scrollbar {
            display: none;
          }
          .hiw-step {
            flex: 0 0 78vw;
            scroll-snap-align: center;
          }
          .hiw-phone {
            width: min(100%, 250px);
          }
        }
      `}</style>
    </section>
  );
}
