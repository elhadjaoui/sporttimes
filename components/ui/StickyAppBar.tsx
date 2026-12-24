'use client';

import { useEffect, useRef, useState } from 'react';
import AppStoreButton from '@/components/ui/AppStoreButton';
import type { Dictionary } from '@/lib/i18n';

// Pages without a hero show the bar after this much scrolling.
const NO_HERO_SCROLL = 600;

// Phones and tablets (the CSS hides it from 1024px): the App Store button
// in a bar pinned to the bottom, once the hero, which has its own, has
// scrolled away. `suppressed` hides it while the menu or the language
// sheet is open. While it is on the page, <html> carries the bar's height
// (--app-bar-h) so the page ends above it (has-app-bar) and the cookie
// banner sits on top of it while it shows (app-bar-shown).
export default function StickyAppBar({
  cta,
  pathname,
  onHome,
  suppressed,
}: {
  cta: Dictionary['cta'];
  pathname: string;
  onHome: boolean;
  suppressed: boolean;
}) {
  const bar = useRef<HTMLDivElement>(null);
  const [past, setPast] = useState(false);

  // The hero is #hero, else the homepage's first section.
  useEffect(() => {
    setPast(false);
    const hero =
      document.getElementById('hero') ??
      (onHome ? document.querySelector('main section') : null);
    if (hero && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver(([entry]) => {
        setPast(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      });
      io.observe(hero);
      return () => io.disconnect();
    }
    const update = () => setPast(window.scrollY > NO_HERO_SCROLL);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [pathname, onHome]);

  useEffect(() => {
    const node = bar.current;
    if (!node) return;
    const root = document.documentElement;
    const measure = () =>
      root.style.setProperty('--app-bar-h', `${node.offsetHeight}px`);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(node);
    root.classList.add('has-app-bar');
    return () => {
      ro.disconnect();
      root.classList.remove('has-app-bar');
      root.style.removeProperty('--app-bar-h');
    };
  }, []);

  const shown = past && !suppressed;
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('app-bar-shown', shown);
    return () => root.classList.remove('app-bar-shown');
  }, [shown]);

  return (
    <div ref={bar} className="app-bar" data-shown={shown}>
      <AppStoreButton
        location="sticky_bar"
        label={cta.appStore}
        lines={[cta.appStoreTop, cta.appStoreBottom]}
      />
    </div>
  );
}
