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
      className="relative"
      style={{ padding: 'clamp(5rem, 10vh, 8rem) 0' }}
    >
      <div className="grid-12" data-reveal>
        <div className="col-span-12 xl:col-start-2 xl:col-span-4" data-reveal-child>
          <div className="mono-eyebrow" style={{ marginBottom: 24 }}>
            {t.eyebrow}
          </div>
          <h2
            className="headline-display"
            style={{
              fontSize: 'clamp(2rem, 4.6vw, 3.4rem)',
              color: 'var(--ink)',
              lineHeight: 1.02,
              letterSpacing: '-0.03em',
              marginBottom: 32,
              maxWidth: '12ch',
            }}
          >
            {t.headline}
          </h2>
        </div>

        <div className="col-span-12 xl:col-span-6" data-reveal-child>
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
                <span className="faq-icon" aria-hidden>
                  +
                </span>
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
        .faq-item {
          border-top: 1px solid rgba(245, 245, 240, 0.1);
        }
        .faq-item:last-child {
          border-bottom: 1px solid rgba(245, 245, 240, 0.1);
        }
        .faq-q {
          list-style: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          padding: 20px 0;
          font-family: var(--font-display), Inter, sans-serif;
          font-weight: 900;
          font-size: 19px;
          line-height: 1.2;
          letter-spacing: -0.015em;
          color: var(--ink);
        }
        .faq-q::-webkit-details-marker {
          display: none;
        }
        .faq-icon {
          flex: none;
          font-size: 24px;
          line-height: 1;
          color: var(--lime);
          transition: transform 220ms ease;
        }
        .faq-item[open] .faq-icon {
          transform: rotate(45deg);
        }
        .faq-a {
          margin: 0 0 22px;
          max-width: 58ch;
          font-family: var(--font-body), Inter, system-ui, sans-serif;
          font-size: 16px;
          line-height: 1.55;
          color: var(--muted);
        }
      `}</style>
    </section>
  );
}
