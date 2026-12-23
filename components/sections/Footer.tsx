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

type Network = (typeof SOCIALS)[number]['name'];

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
      aria-label={fill(t.copyLabel, { email })}
      title={copied ? t.copied : t.clickToCopy}
      className="footer-mail tap-target"
      style={{
        background: 'transparent',
        border: 'none',
        padding: 0,
        cursor: 'pointer',
        font: 'inherit',
        textTransform: 'none',
        letterSpacing: '0.02em',
        fontWeight: 500,
        fontSize: 13,
        color: copied ? 'var(--lime, #d4ff3a)' : 'rgba(245,245,240,0.6)',
        transition: 'color 220ms ease',
      }}
    >
      {email}
    </button>
  );
}

// Minimal line-icon social glyphs.
function SocialIcon({ name }: { name: Network }) {
  const common = {
    width: 20,
    height: 20,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };
  switch (name) {
    case 'Instagram':
      return (
        <svg {...common}>
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'TikTok':
      return (
        <svg {...common}>
          <path d="M 14 4 v 10.5 a 3.5 3.5 0 1 1 -3.5 -3.5" />
          <path d="M 14 4 c 0 2.2 1.8 4 4 4" />
        </svg>
      );
    case 'LinkedIn':
      return (
        <svg {...common}>
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <path d="M8 10.5V16" />
          <circle cx="8" cy="7.6" r="0.9" fill="currentColor" stroke="none" />
          <path d="M12 16v-5.5" />
          <path d="M12 12.8a2.3 2.3 0 0 1 4.6 0V16" />
        </svg>
      );
    case 'YouTube':
      return (
        <svg {...common}>
          <rect x="2.5" y="5" width="19" height="14" rx="3.5" />
          <path d="M 10 9 L 15 12 L 10 15 Z" fill="currentColor" />
        </svg>
      );
  }
}

// The footer: the wordmark, then the site's other pages and the cookie
// settings, the socials and the contact address, then the copyright.
export default function Footer({
  t,
  homePath,
  blogPath,
  builderPath,
}: {
  t: Dictionary['footer'];
  // The homepage in this language (Our story is a section of it).
  homePath: string;
  // Set once the blog has articles in this language.
  blogPath?: string;
  builderPath: string;
}) {
  const year = useCurrentYear();
  const links = [
    ...(blogPath ? [{ label: t.links.blog, href: blogPath }] : []),
    { label: t.links.builder, href: builderPath },
    { label: t.links.story, href: `${homePath}#story` },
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
        <div className="foot-row foot-icons">
          {SOCIALS.map((s) => (
            <a
              key={s.name}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.social[s.name]}
              className="footer-link tap-target"
            >
              <SocialIcon name={s.name} />
            </a>
          ))}
          <CopyableEmail email={CONTACT_EMAIL} t={t.email} />
        </div>
      </div>
      <div className="foot-sub">{fill(t.copyright, { year })}</div>

      <style jsx>{`
        .foot {
          --pad: clamp(20px, 4vw, 56px);
          position: relative;
          width: 100%;
          container-type: inline-size;
          padding: clamp(2rem, 5vh, 2.5rem) var(--pad) clamp(1.5rem, 3vh, 1.75rem);
          background: var(--night);
          font-family: var(--font-body), Inter, sans-serif;
          font-weight: 600;
          font-size: 12px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: rgba(245, 245, 240, 0.6);
        }
        .foot-word {
          font-family: var(--font-display), Anton, sans-serif;
          font-weight: 400;
          font-size: calc(100cqw / 4.5);
          line-height: 0.8;
          color: #161616;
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
          align-items: center;
          gap: 16px 32px;
          margin-top: 26px;
        }
        .foot-row {
          display: flex;
          flex-wrap: wrap;
          gap: 4px 22px;
        }
        .foot-sub {
          margin-top: 14px;
        }
        .foot-icons {
          align-items: center;
          gap: 4px 16px;
        }
        .foot-icons :global(a) {
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .footer-link {
          color: rgba(245, 245, 240, 0.6);
          transition: color 220ms ease;
        }
        .foot-icons .footer-link {
          color: rgba(245, 245, 240, 0.75);
        }
        .footer-link:hover,
        .foot-icons .footer-link:hover {
          color: var(--lime);
        }
        .footer-link:focus-visible,
        .foot :global(.footer-mail:focus-visible) {
          outline: 2px solid var(--lime);
          outline-offset: 3px;
          border-radius: 2px;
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
