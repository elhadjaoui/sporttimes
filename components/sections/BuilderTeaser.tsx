'use client';

import LineupPitch from '@/components/lineup/LineupPitch';
import BuilderButton from '@/components/ui/BuilderButton';
import type { Dictionary } from '@/lib/i18n';
import { sampleLineup } from '@/lib/lineup';

// Homepage section 4: the lineup builder, for organisers not ready to
// install anything. A full sample lineup beside one button to the builder.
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
      className="relative"
      style={{ padding: 'clamp(5rem, 10vh, 8rem) 0' }}
    >
      <div className="grid-12 items-center gap-y-10" data-reveal>
        <div className="col-span-12 md:col-span-7 xl:col-start-2 xl:col-span-5" data-reveal-child>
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
          <p
            className="font-body"
            style={{
              fontSize: 17,
              lineHeight: 1.55,
              color: 'var(--muted)',
              maxWidth: '42ch',
              margin: '20px 0 32px',
            }}
          >
            {t.body}
          </p>
          <BuilderButton
            location="builder_teaser"
            href={builderPath}
            label={t.button}
            variant="primary"
          />
        </div>
        <div
          className="col-span-12 md:col-span-5 xl:col-start-8 xl:col-span-3 flex justify-center"
          data-reveal-child
          aria-hidden
        >
          <div className="w-[180px] md:w-[240px]">
            <LineupPitch
              lineup={sampleLineup(screens.names, 10)}
              openLabel={screens.open}
              style={{ border: '1px solid rgba(245,245,240,0.12)' }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
