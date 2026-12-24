'use client';

import { useState } from 'react';
import BuilderDemo, { demoStep, type DemoPhase } from '@/components/sections/BuilderDemo';
import BuilderButton from '@/components/ui/BuilderButton';
import type { Dictionary, Locale } from '@/lib/i18n';

// Homepage section 4: the lineup builder on full lime. Black Anton
// headline, one line of body, three numbered step pills, a dark button,
// and the builder shown working (BuilderDemo): the pill of the step the
// demo is on lights up.
export default function BuilderTeaser({
  t,
  builderPath,
  locale,
  dir = 'ltr',
}: {
  t: Dictionary['builderTeaser'];
  builderPath: string;
  locale: Locale;
  dir?: 'ltr' | 'rtl';
}) {
  // The demo's last frame until it plays (and for good under reduced
  // motion): the Share pill lit.
  const [phase, setPhase] = useState<DemoPhase>('end');
  const step = demoStep(phase);
  return (
    <section
      id="builder"
      data-progress-section
      data-progress-label={t.progressLabel}
      data-palette="hero"
      className="builder sec-lime"
    >
      <div className="builder-inner" data-reveal>
        <div className="builder-copy" data-reveal-child>
          <div className="mono-eyebrow">{t.label}</div>
          <h2 className="builder-headline headline-display">{t.headline}</h2>
          <p className="builder-body">{t.body}</p>
          <ol className="builder-steps">
            {t.steps.map((label, i) => (
              <li key={label} className={i === step ? 'on' : undefined}>
                <i aria-hidden>{i + 1}</i>
                {label}
              </li>
            ))}
          </ol>
          <div>
            <BuilderButton
              location="builder_teaser"
              href={builderPath}
              label={t.button}
              variant="dark"
            />
          </div>
        </div>
        <div className="builder-art" data-reveal-child>
          <p className="sr-only">{t.demo.description}</p>
          <BuilderDemo
            t={t}
            locale={locale}
            dir={dir}
            builderPath={builderPath}
            phase={phase}
            onPhase={setPhase}
          />
        </div>
      </div>
      <style jsx>{`
        .builder {
          position: relative;
          overflow: hidden;
        }
        .builder-inner {
          max-width: 1240px;
          margin: 0 auto;
          padding: clamp(5rem, 10vh, 8rem) clamp(20px, 4vw, 64px);
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 56px;
          align-items: center;
        }
        .builder-copy {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 18px;
        }
        .builder-headline {
          margin: 0;
          font-size: clamp(2.8rem, 12vw, 4.4rem);
        }
        .builder-body {
          margin: 0;
          max-width: 470px;
          font-family: var(--font-body), Inter, sans-serif;
          font-size: 18px;
          line-height: 1.5;
          color: rgba(11, 11, 11, 0.75);
        }
        /* Pills, the active one (the demo's step) in ink. */
        .builder-steps {
          list-style: none;
          margin: 4px 0 10px;
          padding: 0;
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          font-family: var(--font-body), Inter, sans-serif;
          font-weight: 700;
          font-size: 14px;
          line-height: 1.2;
        }
        .builder-steps li {
          display: flex;
          align-items: center;
          gap: 8px;
          padding-block: 8px;
          padding-inline: 8px 14px;
          border: 1.5px solid rgba(11, 11, 11, 0.2);
          border-radius: 999px;
          transition:
            background-color 0.3s,
            color 0.3s,
            border-color 0.3s;
        }
        .builder-steps li.on {
          background: var(--night);
          border-color: var(--night);
          color: var(--lime);
        }
        .builder-steps i {
          font-style: normal;
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background: var(--night);
          color: var(--lime);
          display: grid;
          place-items: center;
          font-size: 11px;
        }
        .builder-art {
          display: flex;
          justify-content: center;
        }
        @media (max-width: 399px) {
          .builder-steps {
            gap: 8px;
            font-size: 13px;
          }
          .builder-steps li {
            gap: 6px;
            padding-inline: 6px 11px;
          }
        }
        @media (min-width: 880px) {
          .builder-inner {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
            gap: 30px;
          }
          .builder-headline {
            font-size: clamp(3.8rem, 6.4vw, 5.75rem);
          }
        }
      `}</style>
    </section>
  );
}
