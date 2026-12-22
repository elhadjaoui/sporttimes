'use client';

import CtaGroup from '@/components/ui/CtaGroup';
import WaitlistForm from '@/components/ui/WaitlistForm';
import { Component as EtherealShadow } from '@/components/ui/etheral-shadow';
import type { Dictionary } from '@/lib/i18n';

const FADE = 'linear-gradient(to bottom, transparent, #000 20%, #000 80%, transparent)';

// The closing call: the App Store (with a QR code on desktop) or, on
// Android, the lineup builder; then the Android waitlist. id="download"
// stays: old links and every waitlist link land here.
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
      className="relative"
      style={{
        padding: 'clamp(5rem, 10vh, 8rem) 0 clamp(3rem, 6vh, 4rem)',
        overflow: 'hidden',
        isolation: 'isolate',
      }}
    >
      <div
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 0,
          pointerEvents: 'none',
          opacity: 0.85,
          maskImage: FADE,
          WebkitMaskImage: FADE,
        }}
      >
        <EtherealShadow
          color="rgba(212, 255, 58, 0.55)"
          animation={{ scale: 80, speed: 60 }}
          noise={{ opacity: 0.6, scale: 1.2 }}
          sizing="fill"
        />
      </div>

      <div className="grid-12" data-reveal style={{ position: 'relative', zIndex: 1 }}>
        <div className="col-span-12 xl:col-start-2 xl:col-span-7" data-reveal-child>
          <div className="mono-eyebrow" style={{ marginBottom: 24 }}>
            {t.eyebrow}
          </div>
          <h2
            className="headline-display uppercase text-ink"
            style={{
              fontSize: 'clamp(2.5rem, 7vw, 5.5rem)',
              lineHeight: 0.95,
              letterSpacing: '-0.04em',
              margin: 0,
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
              maxWidth: '44ch',
              margin: '20px 0 32px',
            }}
          >
            {t.intro}
          </p>
          <CtaGroup
            t={cta}
            location="closing"
            builderPath={builderPath}
            waitlistHref="#waitlist-download"
            showFree={false}
          />
          <div style={{ marginTop: 36, maxWidth: 460 }}>
            <p
              className="font-body"
              style={{
                fontSize: 15,
                lineHeight: 1.5,
                color: 'rgba(245,245,240,0.72)',
                marginBottom: 12,
              }}
            >
              {t.android}
            </p>
            <WaitlistForm source="download" t={t.waitlist} />
            <p
              className="font-body"
              style={{ fontSize: 12, color: 'rgba(245,245,240,0.5)', marginTop: 10 }}
            >
              {t.emailNote}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
