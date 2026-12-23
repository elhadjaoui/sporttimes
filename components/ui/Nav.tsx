"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import MagneticButton from "@/components/ui/MagneticButton";
import { trackAppStoreClick } from "@/lib/analytics";
import { appStoreUrl } from "@/lib/appStore";
import { APP_NAME_DISPLAY } from "@/lib/constants";
import type { Dictionary } from "@/lib/i18n";

// The overlay and its animation library stay out of the first load: they
// load once the page has settled, or as soon as someone reaches for Menu.
const MenuOverlay = dynamic(() => import("./MenuOverlay"), { ssr: false });
const MENU_PRELOAD_MS = 1500;
const NAV_LINK =
  "tap-target font-body text-xs font-semibold tracking-[0.14em] uppercase text-ink/70 hover:text-lime transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime";

export default function Nav({
  t,
  homePath,
  builderPath,
  blogPath,
  otherHomes,
}: {
  t: Dictionary["chrome"];
  homePath: string;
  builderPath: string;
  // Set once the blog has articles in this language.
  blogPath?: string;
  // The homepages in the other languages, for the language switch, each
  // named in its own language.
  otherHomes: {
    href: string;
    lang: string;
    short: string;
    label: string;
    dir: "ltr" | "rtl";
  }[];
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuLoaded, setMenuLoaded] = useState(false);
  const loadMenu = () => setMenuLoaded(true);
  // Once the page moves, the bar gets a dark backdrop so the links never
  // sit on top of a section's text.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    let timer: number | undefined;
    const preload = () => {
      timer = window.setTimeout(() => setMenuLoaded(true), MENU_PRELOAD_MS);
    };
    if (document.readyState === "complete") preload();
    else window.addEventListener("load", preload, { once: true });
    return () => {
      window.removeEventListener("load", preload);
      window.clearTimeout(timer);
    };
  }, []);
  // Only the homepage exists in every language, so the switch only shows
  // there; elsewhere it would lead away from the page being read.
  const onHome = usePathname() === homePath;

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-[70] pointer-events-none">
        <div
          className={`flex items-center justify-between px-6 md:px-10 pointer-events-auto transition-[background-color,padding] duration-300 ${
            scrolled
              ? "py-3 bg-[rgba(5,5,5,0.82)] backdrop-blur-md border-b border-[rgba(245,245,240,0.06)]"
              : "pt-6"
          }`}
        >
          {/* Logo — always returns home */}
          <Link
            href={homePath}
            aria-label={t.homeLabel}
            className="tap-target group flex items-center gap-2 md:gap-3 leading-none hover:text-lime transition-colors"
          >
            <Image
              src="/screens/logo.png"
              alt=""
              width={32}
              height={32}
              className="h-7 w-7 md:h-8 md:w-8 rounded-md object-contain"
            />
            <span
              className="font-display text-xl md:text-[22px] uppercase tracking-[0.04em]"
              style={{ fontWeight: 400 }}
            >
              {APP_NAME_DISPLAY}
            </span>
          </Link>

          <div className="flex items-center gap-6 lg:gap-[26px]">
            {/* Page links: desktop only; the Menu holds them on a phone */}
            <a
              href={`${homePath}#how-it-works`}
              className={`${NAV_LINK} hidden lg:inline-block`}
            >
              {t.links.how}
            </a>
            <a
              href={builderPath}
              className={`${NAV_LINK} hidden lg:inline-block`}
            >
              {t.links.builder}
            </a>
            {blogPath && (
              <a
                href={blogPath}
                className={`${NAV_LINK} hidden lg:inline-block`}
              >
                {t.blog.name}
              </a>
            )}

            {/* Language switch — a full page load, since each language has its own layout */}
            {onHome &&
              otherHomes.map((other) => (
                <a
                  key={other.lang}
                  href={other.href}
                  hrefLang={other.lang}
                  lang={other.lang}
                  dir={other.dir}
                  aria-label={other.label}
                  className={`${NAV_LINK} group`}
                >
                  {other.short}
                  <span className="absolute start-0 -bottom-1 h-px w-full bg-lime origin-left rtl:origin-right scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />
                </a>
              ))}

            {/* Get the app: desktop only */}
            <span
              className="hidden lg:inline-flex"
              onClick={() => trackAppStoreClick("nav")}
            >
              <MagneticButton
                href={appStoreUrl("nav")}
                className="!px-4 !py-2.5 !text-[13px]"
              >
                {t.links.getApp}
              </MagneticButton>
            </span>

            {/* Menu: phones and tablets */}
            <button
              type="button"
              onPointerEnter={loadMenu}
              onFocus={loadMenu}
              aria-expanded={menuOpen}
              aria-haspopup="dialog"
              onClick={() => {
                loadMenu();
                setMenuOpen(true);
              }}
              className={`${NAV_LINK} group lg:hidden`}
            >
              {t.menu}
              <span className="absolute start-0 -bottom-1 h-px w-full bg-lime origin-left rtl:origin-right scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />
            </button>
          </div>
        </div>
      </header>

      {menuLoaded && (
        <MenuOverlay
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          t={t}
          homePath={homePath}
          blogPath={blogPath}
        />
      )}
    </>
  );
}
