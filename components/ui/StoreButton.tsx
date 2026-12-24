'use client';

import { useRef, type PointerEvent } from 'react';
import clsx from 'clsx';
import Button, { AppleLogo, GooglePlayLogo } from '@/components/ui/Button';
import { trackAppStoreClick, trackPlayStoreClick, type CtaLocation } from '@/lib/analytics';
import { appStoreUrl } from '@/lib/appStore';
import type { Store } from '@/lib/device';
import type { Dictionary } from '@/lib/i18n';
import { playStoreUrl } from '@/lib/playStore';
import { burst } from '@/lib/reactions';

type Look = {
  location: CtaLocation;
  compact?: boolean;
  arrow?: boolean;
  tone?: 'lime' | 'dark';
  text?: string;
  label?: string;
  describedBy?: string;
  reactions?: boolean;
};

// The visitor's store buttons, one placement on the site each. Both stores
// are rendered and CSS shows the visitor's own (globals.css, "Store
// buttons"): Google Play on an Android phone, flagged on <html> before the
// first paint (RootShell), and the App Store everywhere else, the server
// render included. A `pair` shows both from 1024px, where a computer
// can't tell which phone its visitor has.
//   cta      the two visible lines of each store ("Free on the" / "App
//            Store"); they are each button's accessible name too, so what
//            people see is what voice control and screen readers hear
//   compact  one line of `text` (falls back to `label`) for the header
//   arrow    one line of `text` and a sliding arrow, no logo (the Our story
//            band); `label` is then its spoken name and starts with `text`
//   tone     'dark' on lime sections: black, light text, the same sheen
//   describedBy  id of an element that describes the button (the header's
//            QR card)
//   reactions  chat reactions float out of it when a mouse comes over it or
//            it is pressed (lib/reactions.ts); on by default, off in the
//            header, where they would leave the screen at once
export default function StoreButtons({
  cta,
  pair = false,
  ...look
}: Look & { cta?: Dictionary['cta']; pair?: boolean }) {
  return (
    <>
      <StoreButton
        {...look}
        store="apple"
        pair={pair}
        lines={cta && [cta.appStoreTop, cta.appStoreBottom]}
      />
      <StoreButton
        {...look}
        store="google"
        pair={pair}
        lines={cta && [cta.googlePlayTop, cta.googlePlayBottom]}
      />
    </>
  );
}

function StoreButton({
  store,
  pair,
  lines,
  location,
  compact = false,
  arrow = false,
  tone = 'lime',
  text,
  label,
  describedBy,
  reactions = true,
}: Look & { store: Store; pair: boolean; lines?: readonly [string, string] }) {
  const wrap = useRef<HTMLSpanElement>(null);
  const react = () => {
    const button = wrap.current?.firstElementChild;
    if (reactions && button) burst(button);
  };
  const google = store === 'google';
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
      onClick={() => (google ? trackPlayStoreClick(location) : trackAppStoreClick(location))}
      onPointerEnter={(e: PointerEvent<HTMLSpanElement>) => {
        if (e.pointerType === 'mouse' && window.matchMedia('(pointer: fine)').matches) react();
      }}
      onPointerDown={react}
    >
      <Button
        href={google ? playStoreUrl(location) : appStoreUrl(location)}
        variant="app"
        ariaLabel={spoken}
        ariaDescribedBy={describedBy}
        className={clsx(
          'justify-center',
          google ? 'store-google' : 'store-apple',
          pair && 'store-pair',
          compact && 'btn-compact',
          tone === 'dark' && 'btn-app-dark'
        )}
      >
        {arrow ? (
          <>
            <span>{text ?? label}</span>
            <i aria-hidden="true">→</i>
          </>
        ) : (
          <>
            {google ? <GooglePlayLogo /> : <AppleLogo />}
            {twoLines ? (
              <span className="two">
                <small>{lines[0]}</small>
                {/[’']$/.test(lines[0]) ? null : ' '}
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
