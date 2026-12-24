'use client';

import { useEffect, useState } from 'react';
import type { Dictionary } from '@/lib/i18n';
import {
  onOpenConsent,
  readConsent,
  saveConsent,
  startAnalytics,
  stopAnalytics,
  type Consent,
} from '@/lib/consent';

// Asks before Google Analytics loads. Shown until the visitor chooses, and
// again from the footer's Cookies link. Both buttons look the same: the
// CNIL requires declining to be as easy as accepting.
export default function ConsentBanner({ t }: { t: Dictionary['consent'] }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const saved = readConsent();
    if (saved === 'granted') startAnalytics();
    if (saved === null) setOpen(true);
    return onOpenConsent(() => setOpen(true));
  }, []);

  const choose = (value: Consent) => {
    saveConsent(value);
    if (value === 'granted') startAnalytics();
    else stopAnalytics();
    setOpen(false);
  };

  if (!open) return null;

  return (
    <section aria-label={t.title} className="consent">
      <div className="mono-eyebrow" style={{ color: 'var(--lime)' }}>
        {t.title}
      </div>
      <p className="consent-body">
        {t.body}{' '}
        <a href="/privacy" className="consent-link">
          {t.privacy}
        </a>
      </p>
      <div className="consent-actions">
        <button
          type="button"
          className="consent-button"
          onClick={() => choose('denied')}
        >
          {t.decline}
        </button>
        <button
          type="button"
          className="consent-button"
          onClick={() => choose('granted')}
        >
          {t.accept}
        </button>
      </div>

      <style jsx>{`
        .consent {
          position: fixed;
          z-index: 75;
          bottom: 16px;
          inset-inline: 16px;
          max-width: 400px;
          padding: 20px;
          border-radius: var(--card-radius);
          border: 1px solid rgba(245, 245, 240, 0.12);
          background: rgba(10, 10, 10, 0.92);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          animation: consent-in 500ms cubic-bezier(0.22, 1, 0.36, 1) both;
          transition: bottom 350ms cubic-bezier(0.2, 0.8, 0.2, 1);
        }
        /* Above the phones' sticky App Store bar while it shows
           (components/ui/StickyAppBar.tsx). */
        :global(html.app-bar-shown) .consent {
          bottom: calc(16px + var(--app-bar-h, 0px));
        }
        @media (prefers-reduced-motion: reduce) {
          .consent {
            transition: none;
          }
        }
        .consent-body {
          margin: 10px 0 16px;
          font-family: var(--font-body), Inter, sans-serif;
          font-size: 14px;
          line-height: 1.5;
          color: rgba(245, 245, 240, 0.72);
        }
        .consent-link {
          color: rgba(245, 245, 240, 0.72);
          text-decoration: underline;
          text-underline-offset: 3px;
          transition: color 220ms ease;
        }
        .consent-link:hover {
          color: var(--lime);
        }
        .consent-actions {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }
        .consent-button {
          font-family: var(--font-body), Inter, sans-serif;
          font-size: 14px;
          font-weight: 700;
          color: #f5f5f0;
          background: transparent;
          padding: 12px 16px;
          border: 1px solid rgba(245, 245, 240, 0.28);
          border-radius: 10px;
          cursor: pointer;
          transition: color 220ms ease, border-color 220ms ease,
            background 220ms ease;
        }
        .consent-button:hover,
        .consent-button:focus-visible {
          color: #050505;
          background: var(--lime);
          border-color: var(--lime);
        }
        @keyframes consent-in {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
        }
      `}</style>
    </section>
  );
}
