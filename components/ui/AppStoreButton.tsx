'use client';

import clsx from 'clsx';
import Button, { AppleLogo } from '@/components/ui/Button';
import { trackAppStoreClick, type CtaLocation } from '@/lib/analytics';
import { appStoreUrl } from '@/lib/appStore';

// The App Store button, tagged with where it sits on the site.
//   lines    the two visible lines ("Free on the" / "App Store"); the button's
//            accessible name is always `label`
//   compact  one line ("Get the app") for the header; pass the text as `text`
//            (falls back to `label`)
//   describedBy  id of an element that describes the button (the header's
//            QR card)
export default function AppStoreButton({
  location,
  label,
  lines,
  compact = false,
  text,
  className,
  describedBy,
}: {
  location: CtaLocation;
  label: string;
  lines?: readonly [string, string];
  compact?: boolean;
  text?: string;
  className?: string;
  describedBy?: string;
}) {
  const twoLines = !compact && lines;
  // The click is recorded on a layout-neutral wrapper, so the anchor stays a
  // plain link.
  return (
    <span style={{ display: 'contents' }} onClick={() => trackAppStoreClick(location)}>
      <Button
        href={appStoreUrl(location)}
        variant="app"
        ariaLabel={label}
        ariaDescribedBy={describedBy}
        className={clsx('justify-center', compact && 'btn-compact', className)}
      >
        <AppleLogo />
        {twoLines ? (
          <span className="two" aria-hidden="true">
            <small>{lines[0]}</small>
            <b>{lines[1]}</b>
          </span>
        ) : (
          <span>{text ?? label}</span>
        )}
      </Button>
    </span>
  );
}
