'use client';

import type { MouseEvent, ReactNode } from 'react';
import clsx from 'clsx';

// lime        plain lime button (404)
// app         the store buttons: lime, store logo, sheen sweep
// dark        black, on lime sections
// link        text link with a sliding arrow
export type ButtonVariant = 'lime' | 'app' | 'dark' | 'link';

// The styles live in app/globals.css (.btn, .btn-app, ...); the builder's
// real <button>s wear .btn-lime and .btn-ghost directly.
export function buttonClassName(variant: ButtonVariant = 'lime', className?: string) {
  return clsx(variant === 'link' ? 'tlink' : `btn btn-${variant}`, className);
}

// Apple logo, from the approved mockup.
export function AppleLogo() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="btn-logo">
      <path d="M16.4 12.6c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9-.7 0-1.8-.8-3-.8-1.5 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7c1.3 0 2.1-1.1 2.8-2.3.9-1.3 1.3-2.6 1.3-2.6s-2.5-1-2.5-3.8zM14.1 5.8c.6-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.1 1.8-1 2.9 1.1.1 2.2-.6 2.8-1.4z" />
    </svg>
  );
}

export function GooglePlayLogo() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="btn-logo">
      <path d="M22.018 13.298l-3.919 2.218-3.515-3.493 3.543-3.521 3.891 2.202a1.49 1.49 0 0 1 0 2.594zM1.337.924a1.486 1.486 0 0 0-.112.568v21.017c0 .217.045.419.124.6l11.155-11.087L1.337.924zm12.207 10.065l3.258-3.238L3.45.195a1.466 1.466 0 0 0-.946-.179l11.04 10.973zm0 2.067l-11 10.933c.298.036.612-.016.906-.183l13.324-7.54-3.23-3.21z" />
    </svg>
  );
}

export default function Button({
  children,
  variant = 'lime',
  href,
  onClick,
  className,
  ariaLabel,
  ariaDescribedBy,
}: {
  children: ReactNode;
  variant?: ButtonVariant;
  href?: string;
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
  className?: string;
  ariaLabel?: string;
  ariaDescribedBy?: string;
}) {
  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (onClick) {
      e.preventDefault();
      onClick(e);
    }
  };

  return (
    <a
      href={href ?? '#'}
      onClick={handleClick}
      aria-label={ariaLabel}
      aria-describedby={ariaDescribedBy}
      className={buttonClassName(variant, className)}
    >
      {variant === 'link' ? (
        <>
          {children}
          <i aria-hidden="true">→</i>
        </>
      ) : (
        children
      )}
    </a>
  );
}
