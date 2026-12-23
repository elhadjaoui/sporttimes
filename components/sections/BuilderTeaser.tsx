'use client';

import LineupPitch from '@/components/lineup/LineupPitch';
import LineupPoster from '@/components/lineup/LineupPoster';
import BuilderButton from '@/components/ui/BuilderButton';
import type { Dictionary } from '@/lib/i18n';
import { sampleLineup } from '@/lib/lineup';

// Homepage section 4: the lineup builder, shown as the matchday poster it
// makes (a full 5v5 sample, tilted) beside one button to the builder.
export default function BuilderTeaser({
  t,
  screens,
  builderPath,
}: {
  t: Dictionary['builderTeaser'];
  screens: Dictionary['screens'];
  builderPath: string;
}) {
  return (
    <section
      id="builder"
      data-progress-section
      data-progress-label={t.progressLabel}
      data-palette="hero"
      className="builder"
    >
      <div className="builder-inner" data-reveal>
        <div className="builder-copy" data-reveal-child>
          <div className="mono-eyebrow">{t.label}</div>
          <h2 className="builder-headline headline-display">
            {t.headline.before}
            <em>{t.headline.accent}</em>
          </h2>
          <p className="builder-body">{t.body}</p>
          <div>
            <BuilderButton
              location="builder_teaser"
              href={builderPath}
              label={t.button}
              variant="primary"
            />
          </div>
        </div>
        <div className="builder-art" data-reveal-child>
          <div className="builder-tilt" aria-hidden>
            <LineupPoster
              title={t.poster.title}
              teams={t.poster.teams}
              footer={t.poster.footer}
            >
              <LineupPitch
                className="pitch-bare"
                lineup={sampleLineup(screens.names, 10, 5)}
                openLabel={screens.open}
              />
            </LineupPoster>
            <span className="builder-tag">{t.tag}</span>
          </div>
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
          color: var(--ink, #f5f5f0);
        }
        .builder-body {
          margin: 0 0 10px;
          max-width: 440px;
          font-family: var(--font-body), Inter, sans-serif;
          font-size: 18px;
          line-height: 1.5;
          color: rgba(245, 245, 240, 0.66);
        }
        .builder-art {
          display: flex;
          justify-content: center;
          padding: 0 24px;
        }
        .builder-tilt {
          position: relative;
          width: min(100%, 390px);
          transform: rotate(-2.5deg);
        }
        .builder-tag {
          position: absolute;
          inset-inline-start: -24px;
          bottom: 46px;
          padding: 8px 12px;
          border-radius: 4px;
          background: var(--ink, #f5f5f0);
          color: #050505;
          font-family: var(--font-body), Inter, sans-serif;
          font-weight: 700;
          font-size: 12px;
          transform: rotate(-4deg);
          box-shadow: 0 10px 24px rgba(0, 0, 0, 0.4);
        }
        @media (min-width: 880px) {
          .builder-inner {
            grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
            gap: 56px;
          }
          .builder-headline {
            font-size: clamp(3.8rem, 6.4vw, 5rem);
          }
        }
      `}</style>
    </section>
  );
}
