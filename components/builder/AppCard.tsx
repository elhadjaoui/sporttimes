'use client';

import AppStoreButton from '@/components/ui/AppStoreButton';
import type { CtaLocation } from '@/lib/analytics';
import type { Dictionary } from '@/lib/i18n';
import s from './Builder.module.css';

// "Running this every week? Your community fills the lineup itself in the
// app." and the App Store button: after a share, and under a shared
// lineup. The builder is where the app's organisers start.
export default function AppCard({
  t,
  cta,
  location,
}: {
  t: Dictionary['builder'];
  cta: Dictionary['cta'];
  location: CtaLocation;
}) {
  return (
    <div className={s.appCard}>
      <p className={s.appText}>
        <b>{t.app.title}</b> {t.app.body}
      </p>
      <AppStoreButton
        location={location}
        label={cta.appStore}
        lines={[cta.appStoreTop, cta.appStoreBottom]}
      />
    </div>
  );
}
