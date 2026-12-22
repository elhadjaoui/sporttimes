'use client';

import { openConsent } from '@/lib/consent';

// Opens the cookie banner again, from a server-rendered page.
export default function CookieSettingsButton({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={openConsent}
      style={{
        background: 'transparent',
        border: 'none',
        padding: 0,
        cursor: 'pointer',
        font: 'inherit',
        color: 'var(--lime)',
        textDecoration: 'underline',
      }}
    >
      {children}
    </button>
  );
}
