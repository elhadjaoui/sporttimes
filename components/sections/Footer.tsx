'use client';

import { useState } from 'react';
import { useCurrentYear } from '@/hooks/useCurrentYear';
import { trackBuilderClick } from '@/lib/analytics';
import { GA_ID, openConsent } from '@/lib/consent';
import type { Dictionary } from '@/lib/i18n';
import { fill } from '@/lib/i18n/fill';
import {
  CONTACT_EMAIL,
  INSTAGRAM_URL,
  LINKEDIN_URL,
  TIKTOK_URL,
  YOUTUBE_URL,
} from '@/lib/site';

const SOCIALS = [
  { name: 'Instagram', href: INSTAGRAM_URL },
  { name: 'TikTok', href: TIKTOK_URL },
  { name: 'LinkedIn', href: LINKEDIN_URL },
  { name: 'YouTube', href: YOUTUBE_URL },
] as const;

// Copyable email — click to copy, shows a brief "copied" confirmation.
function CopyableEmail({
  email,
  t,
}: {
  email: string;
  t: Dictionary['footer']['email'];
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const el = document.createElement('textarea');
      el.value = email;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="tap-target"
      aria-label={fill(t.copyLabel, { email })}
      title={copied ? t.copied : t.clickToCopy}
      style={{
        background: 'transparent',
        border: 'none',
        padding: 0,
        cursor: 'pointer',
        font: 'inherit',
        letterSpacing: 'inherit',
        textTransform: 'inherit',
        color: copied ? 'var(--lime, #d4ff3a)' : 'rgba(245,245,240,0.5)',
        transition: 'color 220ms ease',
      }}
    >
      {email}
    </button>
  );
}

// The footer: wordmark and socials, then the copyright, the site's other
// pages, the cookie settings and the contact address.
export default function Footer({
  t,
  blogPath,
  builderPath,
}: {
  t: Dictionary['footer'];
  // Set once the blog has articles in this language.
  blogPath?: string;
  builderPath: string;
}) {
  const year = useCurrentYear();
  const links = [
    ...(blogPath ? [{ label: t.links.blog, href: blogPath }] : []),
    { label: t.links.builder, href: builderPath },
    { label: t.links.privacy, href: '/privacy' },
    { label: t.links.terms, href: '/terms' },
  ];

  return (
    <footer id="footer" data-progress-section data-progress-label={t.progressLabel} data-palette="hero" className="foot">
      {/* Decoration, not text: drawn from the attribute so nothing reads it. */}
      <div className="foot-word" aria-hidden dir="ltr" data-word="SPORTTIMES" />
      <div className="foot-links">
        <div className="foot-row">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="footer-link tap-target"
              onClick={l.href === builderPath ? () => trackBuilderClick('footer') : undefined}
            >
              {l.label}
            </a>
          ))}
          {GA_ID && (
            <button type="button" onClick={openConsent} className="footer-link footer-button tap-target">
              {t.links.cookies}
            </button>
          )}
        </div>
        <div className="foot-row">
          {SOCIALS.map((s) => (
            <a
              key={s.name}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.social[s.name]}
              className="footer-link tap-target"
            >
              {s.name}
            </a>
          ))}
        </div>
      </div>
      <div className="foot-links foot-sub">
        <span>{fill(t.copyright, { year })}</span>
        <CopyableEmail email={CONTACT_EMAIL} t={t.email} />
      </div>

      <style jsx>{`
        .foot {
          --pad: clamp(20px, 4vw, 56px);
          position: relative;
          width: 100%;
          container-type: inline-size;
          padding: clamp(2rem, 5vh, 2.5rem) var(--pad) clamp(1.5rem, 3vh, 1.75rem);
          border-top: 1px solid rgba(245, 245, 240, 0.08);
          font-family: var(--font-body), Inter, sans-serif;
          font-weight: 600;
          font-size: 12px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: rgba(245, 245, 240, 0.5);
        }
        .foot-word {
          font-family: var(--font-display), Anton, sans-serif;
          font-weight: 400;
          font-size: calc(100cqw / 4.5);
          line-height: 0.8;
          color: #141414;
          white-space: nowrap;
          text-align: center;
          overflow: hidden;
          user-select: none;
        }
        .foot-word::before {
          content: attr(data-word);
        }
        .foot-links {
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          gap: 16px 32px;
          margin-top: 22px;
        }
        .foot-row {
          display: flex;
          flex-wrap: wrap;
          gap: 4px 22px;
        }
        .foot-sub {
          margin-top: 10px;
        }
        .footer-link {
          color: rgba(245, 245, 240, 0.5);
          transition: color 220ms ease;
        }
        .footer-link:hover {
          color: var(--lime);
        }
        .footer-button {
          background: transparent;
          border: 0;
          padding: 0;
          cursor: pointer;
          font: inherit;
          letter-spacing: inherit;
          text-transform: inherit;
        }
      `}</style>
    </footer>
  );
}
