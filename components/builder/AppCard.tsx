'use client';

import StoreButtons from '@/components/ui/StoreButton';
import type { CtaLocation } from '@/lib/analytics';
import type { Dictionary } from '@/lib/i18n';
import s from './Builder.module.css';

// "Running this every week? Your community fills the lineup itself in the
// app." and the store buttons: after a share, and under a shared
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
      <div className={s.appButtons}>
        <StoreButtons location={location} cta={cta} pair />
      </div>
    </div>
  );
}
