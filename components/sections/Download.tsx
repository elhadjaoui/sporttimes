'use client';

import Image from 'next/image';
import CtaGroup from '@/components/ui/CtaGroup';
import WaitlistForm from '@/components/ui/WaitlistForm';
import type { Dictionary } from '@/lib/i18n';

const PHOTO = '/images/blog/header-night-pitch.webp';

// The closing call over the floodlit pitch: the App Store (with a QR code on
// desktop) or, on Android, the lineup builder; then the Android waitlist.
// id="download" stays: old links and every waitlist link land here.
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
      className="close"
    >
      <Image src={PHOTO} alt="" fill quality={50} sizes="100vw" className="close-photo" />
      <div className="close-shade" aria-hidden />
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
        <div className="close-cta" data-reveal-child>
          <CtaGroup
            t={cta}
            location="closing"
            builderPath={builderPath}
            waitlistHref="#waitlist-download"
            showFree={false}
          />
        </div>
        <div className="close-wait" data-reveal-child>
          <p className="close-android">{t.android}</p>
          <WaitlistForm source="download" t={t.waitlist} />
          <p className="close-note">{t.emailNote}</p>
        </div>
      </div>
      <style jsx>{`
        .close {
          position: relative;
          overflow: hidden;
          isolation: isolate;
          text-align: center;
        }
        .close :global(.close-photo) {
          object-fit: cover;
          object-position: center 30%;
          opacity: 0.7;
          z-index: 0;
        }
        .close-shade {
          position: absolute;
          inset: 0;
          z-index: 1;
          pointer-events: none;
          background: radial-gradient(
            60% 70% at 50% 45%,
            rgba(5, 5, 5, 0.35),
            #050505 85%
          );
        }
        .close-inner {
          position: relative;
          z-index: 2;
          max-width: 1240px;
          margin: 0 auto;
          padding: clamp(5rem, 12vh, 7rem) clamp(20px, 4vw, 64px) clamp(4rem, 8vh, 6rem);
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .close-headline {
          margin: 16px 0 24px;
          font-size: clamp(3.2rem, 14vw, 8rem);
          color: var(--ink, #f5f5f0);
        }
        .close-intro {
          margin: 0 0 32px;
          max-width: 44ch;
          font-family: var(--font-body), Inter, sans-serif;
          font-size: 17px;
          line-height: 1.55;
          color: rgba(245, 245, 240, 0.72);
        }
        .close-cta {
          text-align: center;
        }
        .close-cta :global(.flex) {
          justify-content: center;
        }
        .close-wait {
          margin-top: 36px;
          width: 100%;
          max-width: 460px;
          text-align: start;
        }
        .close-android {
          margin: 0 0 12px;
          font-family: var(--font-body), Inter, sans-serif;
          font-size: 15px;
          line-height: 1.5;
          text-align: center;
          color: rgba(245, 245, 240, 0.72);
        }
        .close-note {
          margin: 10px 0 0;
          font-family: var(--font-body), Inter, sans-serif;
          font-size: 12px;
          text-align: center;
          color: rgba(245, 245, 240, 0.5);
        }
      `}</style>
    </section>
  );
}
