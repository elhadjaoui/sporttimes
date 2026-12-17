import type { CSSProperties, ReactNode } from 'react';

// A phone around an app screenshot: bezel, dynamic island, status bar
// and home indicator. The screenshots have no status bar of their own,
// so the screen content (children) starts below this one. Give children
// position: absolute or fill (next/image) with object-fit: cover; the
// screenshots are wider than the screen, so they fit its height and lose
// a little off each side.
//
// Sized by width (the height follows the 9:19.5 ratio), or pass a style
// that fills a sized parent. Inner sizes are in cqw (% of the screen's
// width), so the phone looks the same at any size.
export default function PhoneMockup({
  children,
  style,
  className,
}: {
  children: ReactNode;
  style?: CSSProperties;
  className?: string;
}) {
  return (
    <div
      className={className}
      style={{
        position: 'relative',
        width: '100%',
        aspectRatio: '9 / 19.5',
        padding: '2.8%',
        borderRadius: '14% / 6.5%',
        background:
          'linear-gradient(160deg, #2a2b2c 0%, #121313 45%, #1c1d1e 100%)',
        boxShadow:
          '0 0 0 1px rgba(245, 245, 240, 0.10), inset 0 0 0 1.5px rgba(255, 255, 255, 0.06), 0 30px 70px rgba(0, 0, 0, 0.5)',
        ...style,
      }}
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          borderRadius: '11.5% / 5.3%',
          overflow: 'hidden',
          background: '#000',
          containerType: 'inline-size',
        }}
      >
        <StatusBar />
        <div
          style={{
            position: 'absolute',
            top: STATUS_BAR_HEIGHT,
            left: 0,
            right: 0,
            bottom: 0,
          }}
        >
          {children}
        </div>
        <div
          aria-hidden
          style={{
            position: 'absolute',
            bottom: '2.2cqw',
            left: '50%',
            width: '34cqw',
            height: '1.3cqw',
            marginLeft: '-17cqw',
            borderRadius: 999,
            background: 'rgba(255, 255, 255, 0.85)',
          }}
        />
      </div>
    </div>
  );
}

const STATUS_BAR_HEIGHT = '14cqw';

function StatusBar() {
  return (
    <div
      aria-hidden
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: STATUS_BAR_HEIGHT,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        direction: 'ltr',
        padding: '0 8cqw 0 10cqw',
        color: '#fff',
        fontFamily: 'var(--font-body), Inter, system-ui, sans-serif',
        fontSize: '4.4cqw',
        fontWeight: 600,
        letterSpacing: '-0.01em',
      }}
    >
      <span>9:41</span>
      {/* Dynamic island */}
      <span
        style={{
          position: 'absolute',
          top: '3cqw',
          left: '50%',
          width: '30cqw',
          height: '8.6cqw',
          marginLeft: '-15cqw',
          borderRadius: 999,
          background: '#000',
          boxShadow: '0 0 0 1px rgba(255, 255, 255, 0.07)',
        }}
      />
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '1.4cqw' }}>
        {/* Signal */}
        <svg viewBox="0 0 17 11" style={{ width: '4.6cqw' }} fill="#fff">
          <rect x="0" y="7" width="3" height="4" rx="0.8" />
          <rect x="4.6" y="5" width="3" height="6" rx="0.8" />
          <rect x="9.2" y="2.5" width="3" height="8.5" rx="0.8" />
          <rect x="13.8" y="0" width="3" height="11" rx="0.8" />
        </svg>
        {/* Battery */}
        <svg viewBox="0 0 26 12" style={{ width: '6.6cqw' }}>
          <rect
            x="0.5"
            y="0.5"
            width="22"
            height="11"
            rx="3"
            fill="none"
            stroke="rgba(255,255,255,0.45)"
          />
          <rect x="2" y="2" width="19" height="8" rx="1.8" fill="#fff" />
          <rect x="23.6" y="4" width="1.8" height="4" rx="0.9" fill="rgba(255,255,255,0.45)" />
        </svg>
      </span>
    </div>
  );
}
