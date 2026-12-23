'use client';

import type { MouseEvent, ReactNode } from 'react';
import clsx from 'clsx';

// lime        plain lime button (actions inside the lineup builder, 404)
// app         the App Store button: lime, Apple logo, sheen sweep
// dark        black, on lime sections
// ghost       thin light outline, on dark sections
// light-ghost thin ink outline, on paper / white sections
// link        text link with a sliding arrow
export type ButtonVariant = 'lime' | 'app' | 'dark' | 'ghost' | 'light-ghost' | 'link';

// The styles live in app/globals.css (.btn, .btn-app, ...), so the
// builder's real <button>s can wear them too.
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
