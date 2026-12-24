'use client';

import { useRef, type PointerEvent } from 'react';
import clsx from 'clsx';
import Button, { AppleLogo } from '@/components/ui/Button';
import { trackAppStoreClick, type CtaLocation } from '@/lib/analytics';
import { appStoreUrl } from '@/lib/appStore';
import { burst } from '@/lib/reactions';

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
//   reactions  chat reactions float out of it when a mouse comes over it or
//            it is pressed (lib/reactions.ts); on by default, off in the
//            header, where they would leave the screen at once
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
  reactions = true,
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
  reactions?: boolean;
}) {
  const wrap = useRef<HTMLSpanElement>(null);
  const react = () => {
    const button = wrap.current?.firstElementChild;
    if (reactions && button) burst(button);
  };
  const twoLines = !compact && !arrow && lines;
  // The two visible lines are the button's name (no aria-label), so what
  // voice control and screen readers hear is exactly what is shown.
  const spoken = arrow ? label : undefined;
  // The click is recorded on a layout-neutral wrapper, so the anchor stays a
  // plain link; the wrapper also sets off the reactions.
  return (
    <span
      ref={wrap}
      style={{ display: 'contents' }}
      onClick={() => trackAppStoreClick(location)}
      onPointerEnter={(e: PointerEvent<HTMLSpanElement>) => {
        if (e.pointerType === 'mouse' && window.matchMedia('(pointer: fine)').matches) react();
      }}
      onPointerDown={react}
    >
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
              <span className="two">
                <small>{lines[0]}</small>
                {/[\u2019']$/.test(lines[0]) ? null : ' '}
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
