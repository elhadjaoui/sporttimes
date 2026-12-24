'use client';

import { useEffect, useId, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { APP_QR_SRC } from '@/components/ui/AppQr';
import StoreButtons from '@/components/ui/StoreButton';
import {
  GlobeIcon,
  LanguageDropdown,
  LanguageSheet,
  type LanguageLink,
} from '@/components/ui/LanguageMenu';
import NavLogo from '@/components/ui/NavLogo';
import StickyAppBar from '@/components/ui/StickyAppBar';
import type { Dictionary } from '@/lib/i18n';
import { LANGUAGES, LOCALES, type Locale } from '@/lib/i18n/languages';
import { equivalentPath } from '@/lib/site';

// The overlay and its animation library stay out of the first load: they
// load once the page has settled, or as soon as someone reaches for Menu.
const MenuOverlay = dynamic(() => import('./MenuOverlay'), { ssr: false });
const MENU_PRELOAD_MS = 1500;
// The QR card opens on hover only where there is a mouse and room for it.
const HOVER_QUERY = '(pointer: fine) and (min-width: 1024px)';
// Time to move the pointer from the button onto the card.
const QR_CLOSE_MS = 160;

function focusVisible(el: Element): boolean {
  try {
    return el.matches(':focus-visible');
  } catch {
    // Browsers without :focus-visible: treat every focus as the keyboard's.
    return true;
  }
}

// "Get the app" on a computer: a click goes to the App Store (on a phone,
// to its own store); hovering it,
// or reaching it with the keyboard, opens a card with the QR code, for
// visitors to install from their phone.
function GetApp({ t, cta }: { t: Dictionary['chrome']; cta: Dictionary['cta'] }) {
  const [open, setOpen] = useState(false);
  const timer = useRef<number>();
  const cardId = useId();

  const show = () => {
    if (!window.matchMedia(HOVER_QUERY).matches) return;
    window.clearTimeout(timer.current);
    setOpen(true);
  };
  const hide = (delay: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(false), delay);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <div
      className="nav-app"
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') show();
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse') hide(QR_CLOSE_MS);
      }}
      onFocus={(e) => {
        // Keyboard focus only: a click on the button focuses it too.
        if (focusVisible(e.target)) show();
      }}
      onBlur={() => hide(0)}
    >
      {/* Described by the card only while it shows: a hidden element
          named in aria-describedby is still read out. */}
      <StoreButtons
        location="nav"
        label={t.links.getApp}
        compact
        describedBy={open ? cardId : undefined}
        reactions={false}
      />
      <div id={cardId} className="nav-qr" data-open={open}>
        {/* Fetched with the page (a lazy image inside a hidden card can come
            in only once the card opens), at low priority. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={APP_QR_SRC}
          alt=""
          width={132}
          height={132}
          loading="eager"
          fetchPriority="low"
        />
        <b>{t.qr.title}</b>
        <small>{t.qr.body}</small>
      </div>
    </div>
  );
}

export default function Nav({
  t,
  cta,
  locale,
  homePath,
  builderPath,
  blogPath,
}: {
  t: Dictionary['chrome'];
  cta: Dictionary['cta'];
  locale: Locale;
  homePath: string;
  builderPath: string;
  // Set once the blog has articles in this language.
  blogPath?: string;
}) {
  const pathname = usePathname() ?? homePath;
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuLoaded, setMenuLoaded] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const loadMenu = () => setMenuLoaded(true);

  // Once the page moves, the bar gets a dark backdrop so the links never
  // sit on top of a section's text.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  // The language sheet is for phones and tablets: once the window is wide
  // enough for the dropdown (its button is hidden), close it.
  useEffect(() => {
    if (!sheetOpen) return;
    const wide = window.matchMedia('(min-width: 1024px)');
    const onChange = () => {
      if (wide.matches) setSheetOpen(false);
    };
    onChange();
    wide.addEventListener?.('change', onChange);
    return () => wide.removeEventListener?.('change', onChange);
  }, [sheetOpen]);

  useEffect(() => {
    let timer: number | undefined;
    const preload = () => {
      timer = window.setTimeout(() => setMenuLoaded(true), MENU_PRELOAD_MS);
    };
    if (document.readyState === 'complete') preload();
    else window.addEventListener('load', preload, { once: true });
    return () => {
      window.removeEventListener('load', preload);
      window.clearTimeout(timer);
    };
  }, []);

  const onHome = pathname === homePath;
  // The builder has its own share actions, so no App Store bar there.
  const onBuilder = pathname === builderPath;
  const inBlog =
    !!blogPath && (pathname === blogPath || pathname.startsWith(`${blogPath}/`));

  const languages: LanguageLink[] = LOCALES.map((other) => ({
    locale: other,
    name: LANGUAGES[other].name,
    code: LANGUAGES[other].code,
    dir: LANGUAGES[other].dir,
    href: equivalentPath(pathname, other),
    current: other === locale,
  }));

  const links = [
    { href: `${homePath}#how-it-works`, label: t.links.how },
    { href: builderPath, label: t.links.builder, current: onBuilder },
    { href: `${homePath}#story`, label: t.links.story },
    ...(blogPath ? [{ href: blogPath, label: t.links.blog, current: inBlog }] : []),
  ];

  return (
    <>
      <header className="site-header fixed top-0 left-0 right-0 z-[70]">
        <div className="nav-bar" data-scrolled={scrolled}>
          <a href={homePath} aria-label={t.homeLabel} className="nav-logo">
            <NavLogo />
          </a>

          {/* Computers: the page links in a pill */}
          <nav className="nav-pill" aria-label={t.navLabels.main}>
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                aria-current={link.current ? 'page' : undefined}
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Computers: the language menu and "Get the app" */}
          <div className="nav-end nav-desk">
            <LanguageDropdown t={t} languages={languages} />
            <GetApp t={t} cta={cta} />
          </div>

          {/* Phones and tablets: the language sheet and the menu */}
          <div className="nav-end nav-phone">
            <button
              type="button"
              className="nav-icon nav-icon-line tap-target"
              aria-label={t.language}
              aria-haspopup="dialog"
              aria-expanded={sheetOpen}
              onClick={() => setSheetOpen(true)}
            >
              <GlobeIcon />
            </button>
            <button
              type="button"
              className="nav-icon tap-target"
              aria-label={t.menu}
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              onPointerEnter={loadMenu}
              onFocus={loadMenu}
              onClick={() => {
                loadMenu();
                setMenuOpen(true);
              }}
            >
              <span className="nav-burger" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {menuLoaded && (
        <MenuOverlay
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          t={t}
          cta={cta}
          homePath={homePath}
          blogPath={blogPath}
          scrolled={scrolled}
        />
      )}

      {sheetOpen && (
        <LanguageSheet
          t={t}
          languages={languages}
          onClose={() => setSheetOpen(false)}
        />
      )}

      {!onBuilder && (
        <StickyAppBar
          cta={cta}
          pathname={pathname}
          onHome={onHome}
          suppressed={menuOpen || sheetOpen}
        />
      )}
    </>
  );
}
