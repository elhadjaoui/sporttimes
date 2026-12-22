'use client';

import MagneticButton from '@/components/ui/MagneticButton';
import { trackBuilderClick, type CtaLocation } from '@/lib/analytics';

// A button to the lineup builder in the page's language.
export default function BuilderButton({
  location,
  href,
  label,
  variant = 'ghost',
}: {
  location: CtaLocation;
  href: string;
  label: string;
  variant?: 'primary' | 'ghost';
}) {
  return (
    <span style={{ display: 'contents' }} onClick={() => trackBuilderClick(location)}>
      <MagneticButton href={href} variant={variant} className="justify-center">
        {label}
      </MagneticButton>
    </span>
  );
}
