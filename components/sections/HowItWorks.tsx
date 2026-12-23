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

// How it works in one screen: three dark plates, each with an outlined
// number and a whole phone tilted 3° inside it. Side by side on desktop,
// a horizontal swipe (one plate at a time) on a phone.
export default function HowItWorks({ t }: { t: Dictionary['howItWorks'] }) {
  return (
    <section
      id="how-it-works"
      data-progress-section
      data-progress-label={t.progressLabel}
      data-palette="hero"
      className="hiw"
    >
      <div className="hiw-inner">
        <div className="hiw-head" data-reveal>
          <div className="hiw-head-copy">
            <div className="mono-eyebrow">{t.label}</div>
            <h2 className="hiw-headline headline-display">
              {t.headline.before}
              <em>{t.headline.accent}</em>
            </h2>
          </div>
          <p className="hiw-note">{t.note}</p>
        </div>

        {/* Focusable so the phone layout's sideways scroll works by
            keyboard; it stays a list (a region role would drop that). */}
        <ol className="hiw-steps" data-reveal tabIndex={0} aria-label={t.stepsLabel}>
          {t.steps.map((step, i) => (
            <li key={step.title} className="hiw-step" data-reveal-child>
              <div className="hiw-plate">
                <span className="hiw-num" aria-hidden>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="hiw-phone" role="img" aria-label={step.phone}>
                  <PhoneMockup>
                    <Image
                      src={SHOTS[i]}
                      alt=""
                      fill
                      sizes="200px"
                      style={{ objectFit: 'contain', objectPosition: 'top' }}
                    />
                  </PhoneMockup>
                </div>
              </div>
              <h3 className="hiw-title">{step.title}</h3>
              <p className="hiw-body">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>

      <style jsx>{`
        .hiw {
          position: relative;
          background: #0a0a0a;
        }
        .hiw-inner {
          max-width: 1240px;
          margin: 0 auto;
          padding: clamp(5rem, 10vh, 8rem) clamp(20px, 4vw, 64px);
        }
        .hiw-head {
          display: flex;
          flex-direction: column;
          gap: 20px;
          margin-bottom: 46px;
        }
        .hiw-head-copy {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .hiw-headline {
          margin: 0;
          font-size: clamp(2.8rem, 11vw, 4.75rem);
          color: var(--ink, #f5f5f0);
        }
        .hiw-note {
          margin: 0;
          max-width: 340px;
          font-family: var(--font-body), Inter, sans-serif;
          font-size: 17px;
          line-height: 1.5;
          color: rgba(245, 245, 240, 0.66);
        }
        .hiw-steps {
          list-style: none;
          margin: 0;
          padding: 0;
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 28px;
        }
        .hiw-steps:focus-visible {
          outline: 2px solid var(--lime);
          outline-offset: 6px;
        }
        .hiw-plate {
          position: relative;
          height: 500px;
          border-radius: 6px;
          background: #121212;
          overflow: hidden;
        }
        .hiw-num {
          position: absolute;
          inset-inline-start: 18px;
          top: 6px;
          font-family: var(--font-display), Impact, sans-serif;
          font-weight: 400;
          font-size: 130px;
          line-height: 1;
          color: transparent;
          -webkit-text-stroke: 1.5px rgba(212, 255, 58, 0.55);
        }
        .hiw-phone {
          position: absolute;
          inset-inline-end: 28px;
          top: 44px;
          width: min(180px, 56%);
          transform: rotate(3deg);
          transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .hiw-step:hover .hiw-phone {
          transform: translateY(-6px) rotate(3deg);
        }
        .hiw-title {
          font-family: var(--font-display), Impact, sans-serif;
          font-weight: var(--display-weight);
          font-size: 30px;
          line-height: 1.05;
          text-transform: uppercase;
          letter-spacing: 0.005em;
          color: var(--ink, #f5f5f0);
          margin: 20px 0 6px;
        }
        .hiw-body {
          font-family: var(--font-body), Inter, sans-serif;
          font-size: 16px;
          line-height: 1.5;
          color: rgba(245, 245, 240, 0.66);
          margin: 0;
        }
        @media (min-width: 880px) {
          .hiw-head {
            flex-direction: row;
            justify-content: space-between;
            align-items: flex-end;
          }
          .hiw-headline {
            font-size: clamp(3.8rem, 6.4vw, 4.75rem);
          }
        }
        @media (max-width: 879px) {
          .hiw-steps {
            display: flex;
            overflow-x: auto;
            scroll-snap-type: x mandatory;
            gap: 16px;
            margin: 0 calc(-1 * clamp(20px, 4vw, 64px));
            padding: 0 clamp(20px, 4vw, 64px) 8px;
            scroll-padding-inline: clamp(20px, 4vw, 64px);
            scrollbar-width: none;
          }
          .hiw-steps::-webkit-scrollbar {
            display: none;
          }
          .hiw-step {
            flex: 0 0 82%;
            scroll-snap-align: start;
          }
          .hiw-plate {
            height: 480px;
          }
        }
      `}</style>
    </section>
  );
}
