'use client';

import { trackFaqOpen } from '@/lib/analytics';
import type { Dictionary } from '@/lib/i18n';

// Homepage section 7, on white: the questions, closed until opened (the
// open one's square turns lime). The answers stay in the page's HTML
// inside <details>, so search engines still read them.
export default function FAQ({ t }: { t: Dictionary['faq'] }) {
  return (
    <section
      id="faq"
      data-progress-section
      data-progress-label={t.progressLabel}
      data-palette="hero"
      className="faq sec-white"
    >
      <div className="faq-inner" data-reveal>
        <div className="faq-title" data-reveal-child>
          <div className="mono-eyebrow">{t.label}</div>
          <h2 className="faq-headline headline-display">
            {t.headline.before}
            <em>{t.headline.accent}</em>
          </h2>
        </div>

        <div data-reveal-child>
          {t.questions.map(({ question, answer }, i) => (
            <details
              key={question}
              className="faq-item"
              onToggle={(e) => {
                if (e.currentTarget.open) trackFaqOpen(i + 1);
              }}
            >
              <summary className="faq-q">
                <span>{question}</span>
                <span className="faq-icon" aria-hidden />
              </summary>
              <p className="faq-a">
                {answer}
              </p>
            </details>
          ))}
        </div>
      </div>

      <style jsx>{`
        .faq {
          position: relative;
        }
        .faq-inner {
          max-width: 1240px;
          margin: 0 auto;
          padding: clamp(5rem, 10vh, 8rem) clamp(20px, 4vw, 64px);
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 40px;
        }
        .faq-title {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 14px;
        }
        .faq-headline {
          margin: 0;
          font-size: clamp(3rem, 13vw, 4.5rem);
        }
        .faq-item {
          border-bottom: 1px solid rgba(11, 11, 11, 0.14);
        }
        .faq-item:first-child {
          border-top: 1px solid rgba(11, 11, 11, 0.14);
        }
        .faq-q {
          list-style: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          padding: 20px 0;
          font-family: var(--font-body), Inter, sans-serif;
          font-weight: 600;
          font-size: 18px;
          line-height: 1.3;
          color: var(--night);
        }
        .faq-q::-webkit-details-marker {
          display: none;
        }
        /* Lime would vanish on white: an ink ring. */
        .faq-q:focus-visible {
          outline: 2px solid var(--night);
          outline-offset: 3px;
        }
        .faq-icon {
          position: relative;
          flex: none;
          width: 28px;
          height: 28px;
          border: 1.5px solid var(--night);
          color: var(--night);
          transition: background-color 160ms ease;
        }
        .faq-item[open] .faq-icon {
          background: var(--lime);
        }
        .faq-icon::before,
        .faq-icon::after {
          content: '';
          position: absolute;
          inset-block-start: 50%;
          inset-inline-start: 50%;
          width: 12px;
          height: 2px;
          margin: -1px 0 0 -6px;
          background: currentColor;
        }
        :global([dir='rtl']) .faq-icon::before,
        :global([dir='rtl']) .faq-icon::after {
          margin: -1px -6px 0 0;
        }
        .faq-icon::after {
          transform: rotate(90deg);
          transition: opacity 160ms ease;
        }
        .faq-item[open] .faq-icon::after {
          opacity: 0;
        }
        .faq-a {
          margin: 0 0 24px;
          max-width: 58ch;
          font-family: var(--font-body), Inter, system-ui, sans-serif;
          font-size: 16px;
          line-height: 1.55;
          color: rgba(11, 11, 11, 0.7);
        }
        @media (min-width: 880px) {
          .faq-inner {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr);
            gap: 56px;
            align-items: start;
          }
          .faq-title {
            position: sticky;
            top: 96px;
          }
          .faq-headline {
            font-size: clamp(3.8rem, 6vw, 4.5rem);
          }
        }
      `}</style>
    </section>
  );
}
