'use client';

import type { MouseEvent, ReactNode } from 'react';
import clsx from 'clsx';

type Variant = 'primary' | 'ghost';

// The site's one button: sentence case, a rectangle with soft corners.
// Primary is lime with black text; ghost is a thin outline. Exported for
// the places that need a real <button> (the lineup builder's actions).
export function buttonClassName(variant: Variant = 'primary', className?: string) {
  return clsx(
    'inline-flex items-center gap-2.5 rounded-[10px] px-[22px] py-[15px] font-body text-[15px] font-bold transition-[filter,border-color] duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime',
    variant === 'primary'
      ? 'bg-lime text-bg hover:brightness-95'
      : 'border border-[rgba(245,245,240,0.28)] bg-transparent text-ink hover:border-[rgba(245,245,240,0.5)]',
    className
  );
}

export default function MagneticButton({
  children,
  variant = 'primary',
  href,
  onClick,
  className,
}: {
  children: ReactNode;
  variant?: Variant;
  href?: string;
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
  className?: string;
}) {
  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (onClick) {
      e.preventDefault();
      onClick(e);
    }
  };

  return (
    <a href={href ?? '#'} onClick={handleClick} className={buttonClassName(variant, className)}>
      {children}
    </a>
  );
}
