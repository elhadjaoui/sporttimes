'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import ScreenCycle from '@/components/phones/ScreenCycle';
import AppStoreButton from '@/components/ui/AppStoreButton';
import BuilderButton from '@/components/ui/BuilderButton';
import PhoneMockup from '@/components/ui/PhoneMockup';
import type { Dictionary } from '@/lib/i18n';

// The app's own screens. The side phones hold the match as published
// (start side) and the lineup ready to share (end side).
const MATCH = '/screens/match-created.jpeg';
const SHARE = '/screens/share-lineup.jpeg';
const LINEUP = '/images/blog/app-lineup-10-of-10.webp';
// The middle phone tells the week in a loop: the lineup full, then the
// community created, then the lineup filling up. The side phones show the
// other two screens, so no screen appears twice at once.
const CYCLE = [LINEUP, '/screens/publish_community.jpeg', '/screens/lineup.jpeg'] as const;
// Every phone's screen is at most this wide. One value for all three, so
// a screen the side phones loaded is the same file when the middle one
// cycles to it.
const SCREEN_SIZES = '(min-width: 1024px) 270px, (min-width: 640px) 200px, 170px';
// The middle phone has risen by then (its entrance below), so its first
// screen holds for a full cycle once it is up.
const CYCLE_DELAY_MS = 1600;
// The phones fill these boxes instead of keeping PhoneMockup's ratio, as
// in the approved mockup.
const FILL = { height: '100%', aspectRatio: 'auto' } as const;

// A side phone's screen. Fetched at once (eager, the browser's own
// priority: low priority loaded too late on a throttled 4G test) so it
// paints while its phone is still invisible, before the fan-out. A paint
// at opacity 0 never counts for the Largest Contentful Paint, and the
// phones stay on their own layers (the float), so the side screens are
// never repainted visible and can't take the LCP from the middle one.
function SideScreen({ src }: { src: string }) {
  return (
    <Image
      src={src}
      alt=""
      fill
      sizes={SCREEN_SIZES}
      loading="eager"
      style={{ objectFit: 'contain', objectPosition: 'top' }}
    />
  );
}

// The first screen, from the approved mockup (hero-b-animated-3.html):
// centred over the night pitch, the headline (one line from 1024px, two on
// phones), the subline and the two calls to action, then three real app
// screens fanned out underneath, running off the bottom. On load the photo
// pushes in and keeps drifting, the text rises in, the phones rise and fan
// out, then float while the middle screen cycles. Reduced motion: the
// final state, still. The phones sit in the flow under the buttons, so
// they never cover them whatever the text's length. From 1024px three
// chips float around the phones (decoration, motion-v6.html "4 · Play"):
// they come in once the phones have fanned out, bob, and rise a little
// faster than the page as the hero scrolls away. The loops pause while the
// hero is out of view. The bottom of the photo fades to the page's black,
// where the first sheet (the problem section) slides over it.
export default function Hero({
  t,
  cta,
  builderPath,
}: {
  t: Dictionary['hero'];
  cta: Dictionary['cta'];
  builderPath: string;
}) {
  // data-away while the hero is out of view (set directly: no re-render).
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) =>
      node.toggleAttribute('data-away', !entry.isIntersecting)
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);
  return (
    <section
      ref={ref}
      id="hero"
      data-progress-section
      data-progress-label={t.progressLabel}
      data-palette="hero"
      className="hero"
    >
      {/* The night pitch: decorative. Never the LCP element (the middle
          phone's first screen is), so a low quality, no priority, and the
          hero is at least the viewport's height: a full-viewport image
          counts as a background. */}
      <div className="hero-photo" aria-hidden>
        <Image
          src="/images/blog/header-night-pitch.webp"
          alt=""
          fill
          sizes="100vw"
          quality={60}
          fetchPriority="low"
          style={{ objectFit: 'cover', objectPosition: 'center 70%' }}
        />
      </div>
      <div className="hero-shade" aria-hidden />

      <div className="hero-copy">
        <h1 className="headline-display hero-title hero-in hero-in-1">
          <span className="hero-line">{t.headline[0]}</span>{' '}
          <span className="hero-line">
            <em>{t.headline[1]}</em>
          </span>
        </h1>
        <p className="hero-sub hero-in hero-in-2">{t.subheadline}</p>
        <div className="hero-ctas hero-in hero-in-3">
          <AppStoreButton
            location="hero"
            label={cta.appStore}
            lines={[cta.appStoreTop, cta.appStoreBottom]}
          />
          <BuilderButton location="hero" href={builderPath} label={cta.makeLineup} />
        </div>
      </div>

      <div className="hero-fan" role="img" aria-label={t.phoneLabel}>
        <div className="hero-phone hero-phone-start">
          <PhoneMockup style={FILL}>
            <SideScreen src={MATCH} />
          </PhoneMockup>
        </div>
        <div className="hero-phone hero-phone-mid">
          <PhoneMockup style={FILL}>
            <ScreenCycle
              shots={CYCLE}
              still={0}
              priority
              sizes={SCREEN_SIZES}
              delay={CYCLE_DELAY_MS}
            />
          </PhoneMockup>
        </div>
        <div className="hero-phone hero-phone-end">
          <PhoneMockup style={FILL}>
            <SideScreen src={SHARE} />
          </PhoneMockup>
        </div>
        <div className="hero-chips" aria-hidden="true">
          <span className="hero-chip hero-chip-in">
            <i>✓</i>
            {t.chips.in}
          </span>
          <span className="hero-chip hero-chip-when">{t.chips.when}</span>
          <span className="hero-chip hero-chip-full">{t.chips.full}</span>
        </div>
      </div>

      <style jsx>{`
        /* At least the viewport's height; any spare height goes above and
           below the text, and the phones stay at the bottom. */
        .hero {
          position: relative;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          min-height: 100vh;
          min-height: 100svh;
          padding-top: 100px;
          background: var(--night);
          color: var(--ink-light);
          text-align: center;
        }
        @media (min-width: 768px) {
          .hero {
            padding-top: 110px;
          }
        }
        @media (min-width: 1024px) {
          .hero {
            padding-top: 143px;
          }
        }

        .hero-photo {
          position: absolute;
          inset: -4%;
          opacity: 0.85;
          transform: scale(1.02);
          animation: hero-push 22s ease-out both,
            hero-drift 30s 22s ease-in-out infinite alternate;
        }
        .hero-shade {
          position: absolute;
          inset: 0;
          background: radial-gradient(
              80% 55% at 50% 28%,
              rgba(11, 11, 11, 0.55),
              rgba(11, 11, 11, 0.2) 75%
            ),
            linear-gradient(
              0deg,
              #0b0b0b calc(var(--sheet-r, 0px) + 2%),
              transparent calc(var(--sheet-r, 0px) + 22%)
            );
        }

        .hero-copy {
          position: relative;
          margin-block: auto;
          padding-bottom: 134px;
        }
        .hero-title {
          margin: 0;
          padding-inline: 16px;
          font-size: clamp(2.5rem, 15.2vw, 5.5rem);
          line-height: 0.9;
        }
        .hero-line {
          display: block;
          white-space: nowrap;
        }
        .hero-sub {
          margin: 14px 0 20px;
          padding-inline: 20px;
          font: 500 17px/1.3 var(--font-body), Inter, system-ui, sans-serif;
          color: rgba(245, 245, 240, 0.78);
          text-shadow: 0 1px 12px rgba(0, 0, 0, 0.5);
          text-wrap: balance;
        }
        /* Arabic dots and tails need more room between the lines. */
        .hero-sub:lang(ar) {
          line-height: 1.5;
        }
        .hero-ctas {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          padding-inline: 20px;
        }
        .hero-ctas :global(.btn-app) {
          width: 100%;
          max-width: 420px;
        }
        @media (min-width: 640px) {
          .hero-copy {
            padding-bottom: 72px;
          }
          .hero-sub {
            margin: 20px 0 28px;
            font-size: 21px;
          }
          .hero-ctas {
            flex-direction: row;
            justify-content: center;
            gap: 22px;
          }
          .hero-ctas :global(.btn-app) {
            width: auto;
          }
        }
        @media (min-width: 1024px) {
          .hero-title {
            font-size: clamp(4.5rem, 8vw, 7rem);
            white-space: nowrap;
          }
          .hero-line {
            display: inline;
          }
        }

        .hero-in {
          animation: hero-up 0.9s cubic-bezier(0.2, 0.8, 0.2, 1) both;
        }
        .hero-in-1 {
          animation-delay: 0.1s;
        }
        .hero-in-2 {
          animation-delay: 0.25s;
        }
        .hero-in-3 {
          animation-delay: 0.4s;
        }

        /* The phones: explicit sizes, side phones fanned to -8 / +8 deg
           and partly off-screen on a phone. The start-side phone is on the
           left in English and French and on the right in Arabic; each
           side phone tilts outward. */
        .hero-fan {
          --mid-w: 180px;
          --mid-h: 374px;
          --side-w: 150px;
          --side-h: 312px;
          --side-gap: 75px;
          --side-top: 40px;
          position: relative;
          flex: none;
          height: 360px;
        }
        @media (min-width: 640px) {
          .hero-fan {
            --mid-w: 210px;
            --mid-h: 436px;
            --side-w: 190px;
            --side-h: 395px;
            --side-gap: 150px;
            --side-top: 50px;
            height: 460px;
          }
        }
        /* From 1024px the phones grow with the screen's height (the hero
           fills it), keeping the proportions above: 480px tall on a
           laptop, up to 580px on a tall monitor. */
        @media (min-width: 1024px) {
          .hero-fan {
            --mid-h: clamp(480px, 44vh, 580px);
            --mid-w: calc(var(--mid-h) * 0.482);
            --side-h: calc(var(--mid-h) * 0.906);
            --side-w: calc(var(--side-h) * 0.481);
            --side-gap: calc(var(--mid-w) * 0.714);
            --side-top: calc(var(--mid-h) * 0.115);
            height: calc(var(--mid-h) + 24px);
          }
        }
        .hero-phone {
          position: absolute;
          top: var(--side-top);
          width: var(--side-w);
          height: var(--side-h);
        }
        .hero-phone-mid {
          z-index: 2;
          top: 0;
          width: var(--mid-w);
          height: var(--mid-h);
          inset-inline-start: calc(50% - var(--mid-w) / 2);
          animation: hero-rise 1.1s 0.45s cubic-bezier(0.2, 0.8, 0.2, 1) both,
            hero-float-b 7s 1.6s ease-in-out infinite;
        }
        .hero-phone-start {
          inset-inline-start: calc(50% - var(--side-gap) - var(--side-w));
          transform: rotate(-8deg);
          animation: hero-fan-left 1.2s 0.55s cubic-bezier(0.2, 0.8, 0.2, 1) both,
            hero-float-a 6s 1.8s ease-in-out infinite;
        }
        .hero-phone-end {
          inset-inline-start: calc(50% + var(--side-gap));
          transform: rotate(8deg);
          animation: hero-fan-right 1.2s 0.55s cubic-bezier(0.2, 0.8, 0.2, 1) both,
            hero-float-a 6.5s 1.9s ease-in-out infinite;
        }
        :global(html[dir='rtl']) .hero-phone-start {
          transform: rotate(8deg);
          animation: hero-fan-right 1.2s 0.55s cubic-bezier(0.2, 0.8, 0.2, 1) both,
            hero-float-a 6s 1.8s ease-in-out infinite;
        }
        :global(html[dir='rtl']) .hero-phone-end {
          transform: rotate(-8deg);
          animation: hero-fan-left 1.2s 0.55s cubic-bezier(0.2, 0.8, 0.2, 1) both,
            hero-float-a 6.5s 1.9s ease-in-out infinite;
        }

        @keyframes hero-push {
          from {
            transform: scale(1.16) translateY(2%);
          }
          to {
            transform: scale(1.02);
          }
        }
        @keyframes hero-drift {
          from {
            transform: scale(1.02) translateX(0);
          }
          to {
            transform: scale(1.06) translateX(-1.5%);
          }
        }
        @keyframes hero-up {
          from {
            opacity: 0;
            transform: translateY(24px);
          }
        }
        /* Starts at 0.01, not 0: a paint at opacity 0 never counts as the
           Largest Contentful Paint, and the first screen in this phone is
           the page's LCP element. */
        @keyframes hero-rise {
          from {
            opacity: 0.01;
            transform: translateY(160px);
          }
        }
        @keyframes hero-fan-left {
          from {
            opacity: 0;
            transform: translate(110px, 140px) rotate(0);
          }
          to {
            opacity: 1;
            transform: rotate(-8deg);
          }
        }
        @keyframes hero-fan-right {
          from {
            opacity: 0;
            transform: translate(-110px, 140px) rotate(0);
          }
          to {
            opacity: 1;
            transform: rotate(8deg);
          }
        }
        @keyframes hero-float-a {
          50% {
            translate: 0 -8px;
          }
        }
        @keyframes hero-float-b {
          50% {
            translate: 0 -12px;
          }
        }

        /* The floating chips, from 1024px: two off the start-side phone's
           outer edge, one over the end-side phone's top corner (logical
           sides, so the Arabic page mirrors them), clear of the buttons and
           of what the screens show. Each one comes in (opacity, scale),
           bobs (transform) and, where scroll-driven animations exist, rises
           as the hero scrolls away (translate, --rise). */
        .hero-chips {
          display: none;
        }
        @media (min-width: 1024px) {
          .hero-chips {
            display: block;
          }
        }
        .hero-chip {
          position: absolute;
          z-index: 3;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 14px;
          border-radius: 14px;
          background: var(--ink-light);
          color: var(--night);
          font: 600 13px/1.2 var(--font-body), Inter, system-ui, sans-serif;
          white-space: nowrap;
          box-shadow: 0 18px 40px rgba(0, 0, 0, 0.45);
          animation: hero-chip-in 0.7s 1.7s cubic-bezier(0.2, 1.4, 0.4, 1) both,
            hero-bob 5s 1.7s ease-in-out infinite;
        }
        .hero-chip i {
          flex: none;
          display: grid;
          place-items: center;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: var(--lime);
          font: normal 800 11px/1 var(--font-body), Inter, system-ui, sans-serif;
        }
        .hero-chip-in {
          top: calc(var(--mid-h) * 0.147);
          inset-inline-end: calc(50% + var(--side-gap) + var(--side-w) - 30px);
          --rise: -70px;
        }
        /* Above the end-side phone's top corner, clear of the middle phone:
           the outer side is too narrow for it at 1024px. */
        .hero-chip-when {
          top: -4px;
          inset-inline-start: calc(50% + var(--side-gap) + 20px);
          background: #1b1b1b;
          color: var(--ink-light);
          box-shadow:
            0 18px 40px rgba(0, 0, 0, 0.6),
            0 0 0 1px rgba(245, 245, 240, 0.1);
          animation-delay: 1.85s, 0.1s;
          --rise: -40px;
        }
        .hero-chip-full {
          top: calc(var(--mid-h) * 0.69);
          inset-inline-end: calc(50% + var(--side-gap) + var(--side-w) - 4px);
          animation-delay: 2s, -1.6s;
          --rise: -50px;
        }
        @supports (animation-timeline: view()) {
          .hero {
            view-timeline: --hero block;
          }
          .hero-chip {
            animation: hero-chip-in 0.7s 1.7s cubic-bezier(0.2, 1.4, 0.4, 1) both,
              hero-bob 5s 1.7s ease-in-out infinite,
              hero-chip-rise linear both;
            animation-timeline: auto, auto, --hero;
            animation-range: normal, normal, exit 0% exit 100%;
          }
          .hero-chip-when {
            animation-delay: 1.85s, 0.1s, 0s;
          }
          .hero-chip-full {
            animation-delay: 2s, -1.6s, 0s;
          }
        }
        @keyframes hero-chip-in {
          from {
            opacity: 0;
            scale: 0.85;
          }
        }
        @keyframes hero-bob {
          50% {
            transform: translateY(-10px) rotate(-1deg);
          }
        }
        /* Its own name: keyframes are global, and a second "hero-rise"
           replaced the middle phone's entrance. */
        @keyframes hero-chip-rise {
          to {
            translate: 0 var(--rise);
          }
        }

        /* Out of view: the loops (photo drift, phones floating, chips
           bobbing) hold still. */
        .hero[data-away] .hero-photo,
        .hero[data-away] .hero-phone {
          animation-play-state: paused;
        }
        .hero[data-away] .hero-chip {
          animation-play-state: paused, paused, running;
        }

        /* Reduced motion: the final state, still (selectors outrank the
           Arabic ones above). */
        @media (prefers-reduced-motion: reduce) {
          .hero .hero-photo,
          .hero .hero-in,
          .hero-fan .hero-phone,
          .hero-fan .hero-chip {
            animation: none !important;
          }
        }
      `}</style>
    </section>
  );
}
