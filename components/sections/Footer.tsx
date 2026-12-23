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
      className="tap-target"
      aria-label={fill(t.copyLabel, { email })}
      title={copied ? t.copied : t.clickToCopy}
      style={{
        background: 'transparent',
        border: 'none',
        padding: 0,
        cursor: 'pointer',
        fontFamily: 'var(--font-mono), monospace',
        fontSize: 11,
        letterSpacing: '0.12em',
        color: copied ? 'var(--lime, #d4ff3a)' : 'rgba(245,245,240,0.65)',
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
    <footer
      id="footer"
      data-progress-section
      data-progress-label={t.progressLabel}
      data-palette="hero"
      className="relative w-full"
      style={{
        paddingTop: 'clamp(2.5rem, 5vh, 3.5rem)',
        paddingBottom: 'clamp(2rem, 4vh, 3rem)',
        borderTop: '1px solid rgba(245,245,240,0.08)',
      }}
    >
      <div className="grid-12 gap-y-6">
        <div className="col-span-12 xl:col-start-2 xl:col-span-6 flex items-center gap-5 flex-wrap">
          <div
            style={{
              fontFamily: 'var(--font-display), Inter, sans-serif',
              fontWeight: 900,
              fontSize: 22,
              letterSpacing: '-0.02em',
              color: '#F5F5F0',
              textTransform: 'uppercase',
            }}
          >
            SPORTTIMES
          </div>
          <div style={{ width: 1, height: 16, background: 'rgba(245,245,240,0.25)' }} />
          <div
            className="mono-eyebrow"
            style={{ color: 'rgba(245,245,240,0.55)', letterSpacing: '0.22em' }}
          >
            {t.tagline}
          </div>
        </div>

        <div className="col-span-12 xl:col-span-3 xl:col-start-10 flex items-center xl:justify-end gap-4">
          {SOCIALS.map((s) => (
            <a
              key={s.name}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.social[s.name]}
              className="social-link tap-target"
            >
              <SocialIcon name={s.name} />
            </a>
          ))}
        </div>

        <div className="col-span-12 xl:col-start-2 xl:col-span-5 footer-meta">
          {fill(t.copyright, { year })}
        </div>

        <div className="col-span-12 xl:col-span-5 xl:col-start-7 flex flex-col xl:items-end gap-5">
          <div className="flex gap-5 flex-wrap footer-meta">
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
              <button
                type="button"
                onClick={openConsent}
                className="footer-link footer-button tap-target"
              >
                {t.links.cookies}
              </button>
            )}
          </div>
          <CopyableEmail email={CONTACT_EMAIL} t={t.email} />
        </div>
      </div>

      <style jsx>{`
        .footer-meta {
          font-family: var(--font-mono), monospace;
          font-size: 11px;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: rgba(245, 245, 240, 0.55);
        }
        .footer-link {
          color: rgba(245, 245, 240, 0.55);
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
        .social-link {
          display: inline-flex;
          padding: 6px;
          color: rgba(245, 245, 240, 0.6);
          transition: color 250ms cubic-bezier(0.22, 1, 0.36, 1),
            transform 250ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .social-link:hover {
          color: var(--lime);
          transform: scale(1.15);
        }
      `}</style>
    </footer>
  );
}
