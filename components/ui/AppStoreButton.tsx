'use client';

import MagneticButton from '@/components/ui/MagneticButton';
import { trackAppStoreClick, type CtaLocation } from '@/lib/analytics';
import { appStoreUrl } from '@/lib/appStore';

// The App Store button, tagged with where it sits on the site.
export default function AppStoreButton({
  location,
  label,
  variant = 'primary',
}: {
  location: CtaLocation;
  label: string;
  variant?: 'primary' | 'ghost';
}) {
  // MagneticButton's onClick cancels the navigation, so the click is
  // recorded on a layout-neutral wrapper instead.
  return (
    <span style={{ display: 'contents' }} onClick={() => trackAppStoreClick(location)}>
      <MagneticButton href={appStoreUrl(location)} variant={variant} className="justify-center">
        {label}
      </MagneticButton>
    </span>
  );
}
