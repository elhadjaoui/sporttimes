'use client';

import clsx from 'clsx';
import Button, { AppleLogo } from '@/components/ui/Button';
import { trackAppStoreClick, type CtaLocation } from '@/lib/analytics';
import { appStoreUrl } from '@/lib/appStore';

// The App Store button, tagged with where it sits on the site.
//   lines    the two visible lines ("Free on the" / "App Store"); they are
//            the button's accessible name too, so what people see is what
//            voice control and screen readers hear
//   compact  one line ("Get the app") for the header; pass the text as `text`
//            (falls back to `label`)
//   arrow    one line of `text` and a sliding arrow, no logo (the Our story
//            band); `label` is then its spoken name and starts with `text`
//   tone     'dark' on lime sections: black, light text, the same sheen
//   describedBy  id of an element that describes the button (the header's
//            QR card)
export default function AppStoreButton({
  location,
  label,
  lines,
  compact = false,
  arrow = false,
  tone = 'lime',
  text,
  className,
  describedBy,
}: {
  location: CtaLocation;
  label: string;
  lines?: readonly [string, string];
  compact?: boolean;
  arrow?: boolean;
  tone?: 'lime' | 'dark';
  text?: string;
  className?: string;
  describedBy?: string;
}) {
  const twoLines = !compact && !arrow && lines;
  // "Gratuit sur l’" + "App Store" joins without a space.
  const spoken = twoLines
    ? `${lines[0]}${/[’']$/.test(lines[0]) ? '' : ' '}${lines[1]}`
    : arrow
      ? label
      : undefined;
  // The click is recorded on a layout-neutral wrapper, so the anchor stays a
  // plain link.
  return (
    <span style={{ display: 'contents' }} onClick={() => trackAppStoreClick(location)}>
      <Button
        href={appStoreUrl(location)}
        variant="app"
        ariaLabel={spoken}
        ariaDescribedBy={describedBy}
        className={clsx(
          'justify-center',
          compact && 'btn-compact',
          tone === 'dark' && 'btn-app-dark',
          className
        )}
      >
        {arrow ? (
          <>
            <span>{text ?? label}</span>
            <i aria-hidden="true">→</i>
          </>
        ) : (
          <>
            <AppleLogo />
            {twoLines ? (
              <span className="two" aria-hidden="true">
                <small>{lines[0]}</small>
                <b>{lines[1]}</b>
              </span>
            ) : (
              <span>{text ?? label}</span>
            )}
          </>
        )}
      </Button>
    </span>
  );
}
