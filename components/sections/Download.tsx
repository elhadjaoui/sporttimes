'use client';

import CtaGroup from '@/components/ui/CtaGroup';
import type { Dictionary } from '@/lib/i18n';

// Homepage section 9, full lime, no photo: one huge centred line, then the
// App Store button in black (with the QR code beside it on desktop) and
// "Make a lineup →".
// id="download" stays: old links land here.
export default function Download({
  t,
  cta,
  builderPath,
}: {
  t: Dictionary['download'];
  cta: Dictionary['cta'];
  builderPath: string;
}) {
  return (
    <section
      id="download"
      data-progress-section
      data-progress-label={t.progressLabel}
      data-palette="hero"
      className="close sec-lime"
    >
      <div className="close-inner" data-reveal>
        <div className="mono-eyebrow" data-reveal-child>
          {t.eyebrow}
        </div>
        <h2 className="close-headline headline-display" data-reveal-child>
          {t.headline.before}
          <em>{t.headline.accent}</em>
        </h2>
        <p className="close-intro" data-reveal-child>
          {t.intro}
        </p>
        <div data-reveal-child>
          <CtaGroup t={cta} location="closing" builderPath={builderPath} onLime />
        </div>
      </div>
      <style jsx>{`
        .close {
          position: relative;
          text-align: center;
        }
        .close-inner {
          max-width: 1240px;
          margin: 0 auto;
          padding: clamp(5rem, 12vh, 7rem) clamp(20px, 4vw, 56px);
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .close-headline {
          margin: 18px 0 26px;
          font-size: clamp(3.4rem, 15vw, 9.375rem);
        }
        /* "Bring your / community." on two lines. */
        .close-headline em {
          display: block;
        }
        .close-intro {
          margin: 0 0 30px;
          max-width: 520px;
          font-family: var(--font-body), Inter, sans-serif;
          font-size: 18px;
          line-height: 1.55;
          color: rgba(11, 11, 11, 0.75);
        }
        .close :global(.qr-link:focus-visible) {
          outline: 2px solid var(--night);
          outline-offset: 4px;
          border-radius: 14px;
        }
      `}</style>
    </section>
  );
}
