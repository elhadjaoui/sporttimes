'use client';

import MatchdayGraphic from '@/components/lineup/MatchdayGraphic';
import BuilderButton from '@/components/ui/BuilderButton';
import type { Dictionary, Locale } from '@/lib/i18n';
import { resolveTeamName } from '@/lib/matchday';

// Homepage section 4: the lineup builder on full lime. Black Anton
// headline, one line of body, three numbered steps, a dark button, and the
// Story graphic it makes (night style, list) tilted -3° with sample data.
export default function BuilderTeaser({
  t,
  screens,
  builderPath,
  locale,
  dir = 'ltr',
}: {
  t: Dictionary['builderTeaser'];
  screens: Dictionary['screens'];
  builderPath: string;
  locale: Locale;
  dir?: 'ltr' | 'rtl';
}) {
  const g = t.graphic;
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
            {t.steps.map((step, i) => (
              <li key={step}>
                <i aria-hidden>{i + 1}</i>
                {step}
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
          <div className="builder-tilt">
            <MatchdayGraphic
              format="story"
              style="night"
              layout="list"
              when={g.when}
              where={g.where}
              formatLabel={g.formatLabel}
              teams={[
                { name: resolveTeamName(g.teams.a, 'lime', locale), kit: 'lime', players: screens.names.slice(0, 5) },
                { name: resolveTeamName(g.teams.b, 'white', locale), kit: 'white', players: screens.names.slice(5, 10) },
              ]}
              labels={{ matchday: g.matchday, organisedOn: g.organisedOn }}
              dir={dir}
            />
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
        }
        .builder-body {
          margin: 0;
          max-width: 470px;
          font-family: var(--font-body), Inter, sans-serif;
          font-size: 18px;
          line-height: 1.5;
          color: rgba(11, 11, 11, 0.75);
        }
        .builder-steps {
          list-style: none;
          margin: 4px 0 10px;
          padding: 0;
          display: flex;
          flex-wrap: wrap;
          gap: 14px 20px;
          font-family: var(--font-body), Inter, sans-serif;
          font-weight: 700;
          font-size: 14px;
        }
        .builder-steps li {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .builder-steps i {
          font-style: normal;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: var(--night);
          color: var(--lime);
          display: grid;
          place-items: center;
          font-size: 12px;
        }
        .builder-art {
          display: flex;
          justify-content: center;
          padding: 20px 0;
        }
        .builder-tilt {
          width: min(100%, 300px);
          border-radius: 14px;
          overflow: hidden;
          transform: rotate(-3deg);
          box-shadow: 0 40px 80px rgba(11, 11, 11, 0.35);
        }
        @media (min-width: 880px) {
          .builder-inner {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            gap: 30px;
          }
          .builder-headline {
            font-size: clamp(3.8rem, 6.4vw, 5.75rem);
          }
          .builder-tilt {
            width: min(100%, 310px);
            margin: -20px 0 -40px;
          }
        }
      `}</style>
    </section>
  );
}
