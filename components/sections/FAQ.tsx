'use client';

import { trackFaqOpen } from '@/lib/analytics';
import type { Dictionary } from '@/lib/i18n';

// Six questions, closed until opened. The answers stay in the page's
// HTML inside <details>, so search engines still read them.
export default function FAQ({ t }: { t: Dictionary['faq'] }) {
  return (
    <section
      id="faq"
      data-progress-section
      data-progress-label={t.progressLabel}
      data-palette="hero"
      className="faq"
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
                {typeof answer === 'string' ? (
                  answer
                ) : (
                  <>
                    {answer.before}{' '}
                    <a href="#download" className="text-lime underline underline-offset-2">
                      {answer.link}
                    </a>{' '}
                    {answer.after}
                  </>
                )}
              </p>
            </details>
          ))}
        </div>
      </div>

      <style jsx>{`
        .faq {
          position: relative;
          background: #0a0a0a;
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
          font-size: clamp(3rem, 13vw, 4.75rem);
          color: var(--ink, #f5f5f0);
        }
        .faq-item {
          border-bottom: 1px solid rgba(245, 245, 240, 0.1);
        }
        .faq-item:first-child {
          border-top: 1px solid rgba(245, 245, 240, 0.1);
        }
        .faq-q {
          list-style: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          padding: 22px 0;
          font-family: var(--font-body), Inter, sans-serif;
          font-weight: 600;
          font-size: 18px;
          line-height: 1.3;
          color: var(--ink, #f5f5f0);
        }
        .faq-q::-webkit-details-marker {
          display: none;
        }
        .faq-q:focus-visible {
          outline: 2px solid var(--lime, #d4ff3a);
          outline-offset: 2px;
        }
        .faq-icon {
          position: relative;
          flex: none;
          width: 28px;
          height: 28px;
          border: 1px solid rgba(212, 255, 58, 0.5);
          border-radius: 6px;
          color: var(--lime, #d4ff3a);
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
          color: var(--muted);
        }
        @media (min-width: 880px) {
          .faq-inner {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr);
            gap: 56px;
            align-items: start;
          }
          .faq-title {
            position: sticky;
            top: 96px;
          }
          .faq-headline {
            font-size: clamp(4rem, 6.4vw, 4.75rem);
          }
        }
      `}</style>
    </section>
  );
}
