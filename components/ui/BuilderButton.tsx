'use client';

import Button, { type ButtonVariant } from '@/components/ui/Button';
import { trackBuilderClick, type CtaLocation } from '@/lib/analytics';

// A link to the lineup builder in the page's language. A text link by
// default; the filled variants are for lime (dark) and dark (ghost) sections.
export default function BuilderButton({
  location,
  href,
  label,
  variant = 'link',
}: {
  location: CtaLocation;
  href: string;
  label: string;
  variant?: Exclude<ButtonVariant, 'app' | 'lime'>;
}) {
  return (
    <span style={{ display: 'contents' }} onClick={() => trackBuilderClick(location)}>
      <Button href={href} variant={variant} className="justify-center">
        {label}
        {variant !== 'link' && <i aria-hidden="true">→</i>}
      </Button>
    </span>
  );
}
