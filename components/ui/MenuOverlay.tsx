'use client';

import { useRef, useState } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import AppStoreButton from '@/components/ui/AppStoreButton';
import { CloseIcon } from '@/components/ui/LanguageMenu';
import NavLogo from '@/components/ui/NavLogo';
import { getLenis } from '@/lib/lenisInstance';
import { useModal } from '@/hooks/useModal';
import { CHAPTERS } from '@/lib/constants';
import type { Dictionary } from '@/lib/i18n';

// The menu on phones and tablets: the chapters, the blog and the App Store
// button, over the whole screen. Its top row repeats the header's, with
// the close button where the menu button was.
export default function MenuOverlay({
  open,
  onClose,
  t,
  cta,
  homePath,
  blogPath,
  scrolled,
}: {
  open: boolean;
  onClose: () => void;
  t: Dictionary['chrome'];
  cta: Dictionary['cta'];
  homePath: string;
  blogPath?: string;
  // The header's state, so the top rows line up.
  scrolled: boolean;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  useModal(panel, open, onClose);

  const handleJump = (anchor: string) => {
    const el = document.getElementById(anchor);
    onClose();
    // If we're on a route that doesn't have this section, navigate home.
    if (!el) {
      window.location.href = `${homePath}#${anchor}`;
      return;
    }
    requestAnimationFrame(() => {
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.4, force: true });
      else el.scrollIntoView({ behavior: 'smooth' });
    });
  };

  // The blog, when it has articles, follows the chapters as one more item.
  const chapterCount = (CHAPTERS.length + (blogPath ? 1 : 0))
    .toString()
    .padStart(2, '0');
  const items: {
    num: string;
    name: string;
    onClick?: () => void;
    href?: string;
  }[] = [
    ...CHAPTERS.map((c) => ({
      num: c.num,
      name: t.chapters[c.anchor].name,
      onClick: () => handleJump(c.anchor),
    })),
    ...(blogPath ? [{ num: chapterCount, name: t.blog.name, href: blogPath }] : []),
  ];
  const activeTagline =
    hovered == null
      ? t.defaultTagline
      : hovered < CHAPTERS.length
        ? t.chapters[CHAPTERS[hovered].anchor].tagline
        : t.blog.tagline;

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {open && (
          <motion.div
            ref={panel}
            key="menu"
            role="dialog"
            aria-modal="true"
            aria-label={t.menu}
            tabIndex={-1}
            data-lenis-prevent
            initial={{ y: '-100%' }}
            animate={{ y: '0%' }}
            exit={{ y: '-100%' }}
            transition={{ duration: 0.7, ease: [0.83, 0, 0.17, 1] }}
            className="menu-overlay"
          >
            <div className="nav-bar" data-scrolled={scrolled}>
              <span className="nav-logo" aria-hidden="true">
                <NavLogo />
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.close}
                className="nav-icon tap-target"
              >
                <CloseIcon />
              </button>
            </div>

            {/* Chapter list — large stacked items with hover-revealed taglines */}
            <nav
              aria-label={t.navLabels.chapters}
              className="relative flex-1 mt-8 md:mt-14 px-6 md:px-12 grid grid-cols-12 gap-4 md:gap-8 content-start"
            >
              <ul
                className="col-span-12 md:col-span-8"
                onMouseLeave={() => setHovered(null)}
              >
                {items.map((item, i) => {
                  const isHovered = hovered === i;
                  const isAnyHovered = hovered != null;
                  const row = {
                    onMouseEnter: () => setHovered(i),
                    className:
                      'menu-row group flex items-baseline gap-6 md:gap-12 w-full text-start py-4 md:py-5 transition-opacity duration-300',
                    style: { opacity: isAnyHovered && !isHovered ? 0.32 : 1 },
                  };
                  const content = (
                    <>
                      <span className="font-body font-semibold text-[11px] md:text-xs tracking-[0.14em] text-lime min-w-[3ch] transition-all duration-500 group-hover:-translate-x-1 rtl:group-hover:translate-x-1">
                        {item.num}
                      </span>
                      <span
                        style={{ fontWeight: 'var(--display-weight)' }}
                        className="font-display uppercase leading-none text-[clamp(2rem,6.5vw,5rem)] transition-all duration-500 group-hover:translate-x-3 rtl:group-hover:-translate-x-3 group-hover:text-lime"
                      >
                        {item.name}
                      </span>
                      <span
                        className="ms-auto font-body text-xs text-ink/30 transition-all duration-500 group-hover:text-lime group-hover:translate-x-2 rtl:group-hover:-translate-x-2 rtl:-scale-x-100"
                        aria-hidden
                      >
                        →
                      </span>
                    </>
                  );
                  return (
                    <motion.li
                      key={item.num}
                      initial={{ y: 50, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{
                        delay: 0.18 + i * 0.05,
                        duration: 0.6,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="border-b border-ink/8"
                    >
                      {item.href ? (
                        <a href={item.href} {...row}>
                          {content}
                        </a>
                      ) : (
                        <button type="button" onClick={item.onClick} {...row}>
                          {content}
                        </button>
                      )}
                    </motion.li>
                  );
                })}
              </ul>

              {/* Right column — live tagline + meta info */}
              <aside className="hidden md:flex md:col-span-4 flex-col justify-between min-h-[360px] pt-2">
                <div>
                  <div className="font-body text-[11px] font-semibold tracking-[0.14em] uppercase text-ink/55 mb-3">
                    {t.nowShowing}
                  </div>
                  <motion.p
                    key={hovered ?? 'default'}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, ease: 'easeOut' }}
                    style={{ fontWeight: 400 }}
                    className="font-display text-2xl leading-tight text-ink/85"
                  >
                    {activeTagline}
                  </motion.p>
                </div>

                <div className="space-y-3">
                  <div className="h-px w-full bg-ink/10" />
                  <div className="flex items-baseline justify-between font-body text-[11px] font-semibold tracking-[0.14em] uppercase text-ink/55">
                    <span>{t.madeIn}</span>
                    <span className="text-lime/70">{t.launchStatus}</span>
                  </div>
                </div>
              </aside>
            </nav>

            {/* The App Store button, since the sticky bar hides under the menu */}
            <div className="menu-foot">
              <AppStoreButton
                location="menu"
                label={cta.appStore}
                lines={[cta.appStoreTop, cta.appStoreBottom]}
              />
              <span className="hidden md:inline font-body text-[11px] font-semibold tracking-[0.14em] uppercase text-ink/55">
                {t.pressEsc.before}
                <span className="text-lime/80">{t.pressEsc.key}</span>
                {t.pressEsc.after}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
