'use client';

import Image from 'next/image';
import ScreenCycle from '@/components/phones/ScreenCycle';
import CtaGroup from '@/components/ui/CtaGroup';
import PhoneMockup from '@/components/ui/PhoneMockup';
import type { Dictionary } from '@/lib/i18n';

// The app's own screens, in the order of the subheadline: the match is
// published, the lineup fills, the lineup goes to the group chat. Replace
// the files in public/screens to update them.
const SHOTS = [
  '/screens/match-created.jpeg',
  '/screens/lineup.jpeg',
  '/screens/share-lineup.jpeg',
] as const;
// Reduced motion holds the lineup.
const STILL = 1;

// The first screen: the promise beside the product. The text is readable
// at first paint; nothing hides it for an entrance. The phone floats and
// cycles through the app's real screens. It sits right of
// the text on desktop and under the buttons on a phone.
export default function Hero({
  t,
  cta,
  builderPath,
}: {
  t: Dictionary['hero'];
  cta: Dictionary['cta'];
  builderPath: string;
}) {
  return (
    <section
      id="top"
      data-progress-section
      data-progress-label={t.progressLabel}
      data-palette="hero"
      className="relative w-full overflow-hidden flex items-center"
      style={{
        minHeight: '100svh',
        paddingTop: 'clamp(6.5rem, 14vh, 9rem)',
        paddingBottom: 'clamp(3.5rem, 8vh, 5rem)',
      }}
    >
      {/* The night pitch: decorative, and never the LCP element (the first
          phone screen is), so a low quality and no priority. */}
      <div className="hero-photo" aria-hidden>
        <Image
          src="/images/blog/header-night-pitch.webp"
          alt=""
          fill
          sizes="100vw"
          quality={50}
          fetchPriority="low"
          className="object-cover"
          style={{ objectPosition: 'center 72%' }}
        />
      </div>
      <div className="hero-shade" aria-hidden />

      <div className="grid-12 items-center gap-y-14 relative z-10">
        <div className="col-span-12 xl:col-span-7">
          <div className="mono-eyebrow mb-4 md:mb-5">{t.eyebrow}</div>

          <h1 className="headline-display text-ink text-[clamp(2.5rem,14vw,6.5rem)] xl:text-[clamp(5rem,8.4vw,7.5rem)] mb-5 md:mb-6">
            <span className="block whitespace-nowrap">{t.headline[0]}</span>
            <span className="block whitespace-nowrap">
              <em>{t.headline[1]}</em>
            </span>
          </h1>

          <p className="font-body text-[17px] md:text-[19px] leading-normal text-ink/66 max-w-[440px] mb-8">
            {t.subheadline}
          </p>

          <CtaGroup t={cta} location="hero" builderPath={builderPath} />
        </div>

        <div className="col-span-12 xl:col-start-8 xl:col-span-5 flex justify-center">
          <div className="hero-stage">
            <div
              role="img"
              aria-label={t.phoneLabel}
              className="hero-tilt w-[min(64vw,250px)] xl:w-[270px] 2xl:w-[300px]"
            >
              <div className="hero-phone">
                <PhoneMockup>
                  <ScreenCycle shots={SHOTS} still={STILL} priority />
                </PhoneMockup>
              </div>
            </div>
            <div className="hero-sticker" aria-hidden>
              <div className="font-display" style={{ fontWeight: 400 }}>
                {t.sticker.number}
              </div>
              <small>{t.sticker.caption}</small>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .hero-photo {
          position: absolute;
          inset: 0;
          opacity: 0.6;
        }
        .hero-shade {
          position: absolute;
          inset: 0;
          background: linear-gradient(
              180deg,
              rgba(5, 5, 5, 0.5) 0%,
              #050505 92%
            ),
            linear-gradient(0deg, #050505 2%, transparent 45%);
        }
        @media (min-width: 1280px) {
          .hero-shade {
            background: linear-gradient(
                90deg,
                #050505 28%,
                rgba(5, 5, 5, 0.15) 68%,
                #050505 100%
              ),
              linear-gradient(0deg, #050505 2%, transparent 45%);
          }
          :global(html[dir='rtl']) .hero-shade {
            background: linear-gradient(
                270deg,
                #050505 28%,
                rgba(5, 5, 5, 0.15) 68%,
                #050505 100%
              ),
              linear-gradient(0deg, #050505 2%, transparent 45%);
          }
        }
        .hero-stage {
          position: relative;
          display: flex;
          justify-content: center;
        }
        .hero-tilt {
          transform: rotate(4deg);
        }
        .hero-phone {
          animation: hero-float 6s ease-in-out infinite;
        }
        .hero-sticker {
          position: absolute;
          inset-inline-start: 4%;
          bottom: -42px;
          z-index: 2;
          transform: rotate(-7deg);
          background: #d4ff3a;
          color: #050505;
          padding: 10px 14px 9px;
          border-radius: 6px;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
          max-width: 190px;
        }
        .hero-sticker :global(.font-display) {
          font-size: 34px;
          line-height: 0.9;
        }
        .hero-sticker small {
          display: block;
          font: 700 11px/1.3 var(--font-body), Inter, system-ui, sans-serif;
          margin-top: 4px;
        }
        :global(html[dir='rtl']) .hero-sticker {
          transform: rotate(7deg);
        }
        @media (min-width: 1280px) {
          .hero-sticker {
            inset-inline-start: -72%;
            bottom: 12%;
            padding: 14px 18px 12px;
          }
          .hero-sticker :global(.font-display) {
            font-size: 40px;
          }
          .hero-sticker small {
            font-size: 12px;
          }
        }
        @keyframes hero-float {
          0%,
          100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-12px);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .hero-phone {
            animation: none;
          }
        }
      `}</style>
    </section>
  );
}
