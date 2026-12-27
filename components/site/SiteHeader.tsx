"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons";
import { Container, cx } from "@/components/ui";
import { LanguageToggle } from "@/components/site/LanguageToggle";
import { ThemeToggle } from "@/components/site/ThemeToggle";
import type { Locale } from "@/lib/i18n";

export type ResolvedNavItem = {
  href: string;
  label: string;
  children?: ResolvedNavItem[];
};

export type HeaderLabels = {
  siteName: string;
  tagline: string;
  donate: string;
  portal: string;
  menu: string;
  openMenu: string;
  closeMenu: string;
  skipToContent: string;
  language: string;
  theme: string;
  themeLight: string;
  themeDark: string;
  themeSystem: string;
  openToday: string;
  closedToday: string;
};

export function SiteHeader({
  locale,
  nav,
  labels,
  phone,
  phoneE164,
  hoursSummary,
  isOpenNow,
}: {
  locale: Locale;
  nav: ResolvedNavItem[];
  labels: HeaderLabels;
  phone: string;
  phoneE164: string;
  hoursSummary: string;
  isOpenNow: boolean;
}) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  // Close everything on navigation — otherwise the drawer stays open over the
  // page the visitor just asked for.
  useEffect(() => {
    setDrawerOpen(false);
    setOpenMenu(null);
  }, [pathname]);

  // Escape closes whichever layer is open; a click outside closes dropdowns.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpenMenu(null);
      setDrawerOpen(false);
    }
    function onPointerDown(event: PointerEvent) {
      if (!navRef.current?.contains(event.target as Node)) setOpenMenu(null);
    }
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  // Stop the page scrolling behind the open mobile drawer.
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  /**
   * Publish the header's real height so the drawer sits directly beneath it.
   *
   * The old 4.5rem fallback only matched mobile by coincidence: the utility
   * bar is `hidden lg:block`, so the header is two different heights.
   */
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    const publish = () => {
      if (window.matchMedia("(min-width: 64rem)").matches) setDrawerOpen(false);
      document.documentElement.style.setProperty(
        "--header-h",
        `${header.getBoundingClientRect().height}px`,
      );
    };

    publish();
    const observer = new ResizeObserver(publish);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  const isActive = (href: string) =>
    pathname === href || (href !== `/${locale}` && pathname.startsWith(`${href}/`));

  return (
    <>
    <header
      ref={headerRef}
      className="site-header sticky top-0 z-50 shrink-0 border-b border-hairline bg-surface"
    >
      <a href="#main" className="skip-link">
        {labels.skipToContent}
      </a>

      {/* Utility bar — hours, phone, language, account */}
      <div className="utility-bar hidden lg:block">
        <Container width="wide">
          <div className="flex h-10 items-center justify-between text-sm">
            <div className="flex items-center gap-5">
              <span className="inline-flex items-center gap-2 text-muted">
                <span
                  className={cx(
                    "h-2 w-2 rounded-full",
                    isOpenNow ? "bg-tulsi-500" : "bg-ink-400",
                  )}
                  aria-hidden="true"
                />
                <span className="font-semibold text-heading">
                  {isOpenNow ? labels.openToday : labels.closedToday}
                </span>
                <span className="text-muted">· {hoursSummary}</span>
              </span>
            </div>
            <div className="flex items-center gap-4">
              <a
                className="inline-flex items-center gap-1.5 text-muted hover:text-accent"
                href={`tel:${phoneE164}`}
              >
                <Icon.Phone className="h-4 w-4" />
                {phone}
              </a>
              <Link href={`/${locale}/portal`} className="inline-flex items-center gap-1.5">
                <Icon.Users className="size-4" /> {labels.portal}
              </Link>
              <LanguageToggle locale={locale} label={labels.language} />
              <ThemeToggle
                label={labels.theme}
                lightLabel={labels.themeLight}
                darkLabel={labels.themeDark}
                systemLabel={labels.themeSystem}
              />
            </div>
          </div>
        </Container>
      </div>

      {/* Main bar */}
      <Container width="wide">
        <div className="flex h-16 items-center justify-between gap-2 sm:h-19 sm:gap-3">
          {/*
            min-w-0 is load-bearing. A flex item defaults to min-width:auto and
            so refuses to shrink below its content, which pushed the wordmark
            out of the header. English showed it and Marathi did not because
            `uppercase` widens Latin text but does nothing to Devanagari, which
            is caseless.
          */}
          <Link
            href={`/${locale}`}
            className="group flex min-w-0 items-center gap-1.5 sm:gap-3"
            onClick={() => {
              setDrawerOpen(false);
              if (pathname === `/${locale}`) document.getElementById("main")?.focus({ preventScroll: true });
            }}
            aria-label={labels.siteName}
          >
            <Image
              src="/images/logo.png"
              alt=""
              width={127}
              height={105}
              priority
              className="h-9 w-auto shrink-0 sm:h-12"
            />
            <span className="min-w-0 leading-tight">
              <span className="block font-display text-[clamp(.9rem,4vw,1.25rem)] font-semibold text-heading">
                {labels.siteName}
              </span>
              <span className="block truncate text-[0.68rem] tracking-[0.14em] text-brand uppercase sm:text-xs">
                {labels.tagline}
              </span>
            </span>
          </Link>

          <nav
            ref={navRef}
            aria-label="Primary"
            className="primary-nav hidden items-center whitespace-nowrap lg:flex"
          >
            {nav.map((item) => {
              const active = isActive(item.href);
              if (!item.children?.length) {
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cx(
                      "rounded-full px-3.5 py-2 font-medium transition-colors",
                      active ? "bg-brand-soft text-brand" : "text-body hover:bg-surface-raised",
                    )}
                  >
                    {item.label}
                  </Link>
                );
              }
              const expanded = openMenu === item.href;
              return (
                <div key={item.href} className="relative">
                  <button
                    type="button"
                    aria-expanded={expanded}
                    aria-haspopup="true"
                    onClick={() => setOpenMenu(expanded ? null : item.href)}
                    className={cx(
                      "inline-flex items-center gap-1 rounded-full px-3.5 py-2 font-medium transition-colors",
                      active || expanded
                        ? "bg-brand-soft text-brand"
                        : "text-body hover:bg-surface-raised",
                    )}
                  >
                    {item.label}
                    <Icon.ChevronDown
                      className={cx(
                        "h-4 w-4 transition-transform",
                        expanded && "rotate-180",
                      )}
                    />
                  </button>
                  {expanded ? (
                    <div className="absolute left-0 top-full z-50 mt-2 w-72 overflow-hidden rounded-card border border-hairline bg-surface p-2 shadow-lift">
                      {item.children.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          className="block rounded-lg px-3 py-2.5 text-body hover:bg-surface-raised hover:text-brand"
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href={`/${locale}/donate`}
              aria-label={labels.donate}
              onClick={() => setDrawerOpen(false)}
              className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-full bg-saffron-600 px-2 text-sm font-semibold text-white shadow-soft hover:bg-saffron-700 sm:px-5 sm:text-base"
            >
              <Icon.Heart className="size-5" />
              <span className="hidden min-[390px]:inline">{labels.donate}</span>
            </Link>
            <button
              type="button"
              className="rounded-full border border-hairline p-2.5 text-heading lg:hidden"
              aria-expanded={drawerOpen}
              aria-label={drawerOpen ? labels.closeMenu : labels.openMenu}
              aria-controls="mobile-nav"
              onClick={() => setDrawerOpen((open) => !open)}
            >
              {drawerOpen ? (
                <Icon.Close className="h-6 w-6" title={labels.closeMenu} />
              ) : (
                <Icon.Menu className="h-6 w-6" title={labels.openMenu} />
              )}
            </button>
          </div>
        </div>
      </Container>
      </header>

      {/* Keep the fixed drawer outside the header's stacking context. */}
      {drawerOpen ? (
        <div
          id="mobile-nav"
          className="fixed inset-x-0 bottom-0 top-[var(--header-h,4.5rem)] z-40 overflow-y-auto border-t border-hairline bg-canvas lg:hidden"
        >
          <Container>
            <nav aria-label="Primary mobile" className="flex flex-col py-3"
              onClick={(event) => {
                if (event.target instanceof Element && event.target.closest("a")) setDrawerOpen(false);
              }}>
              {nav.map((item) => (
                <div key={item.href} className="relative border-b border-hairline">
                  <Link href={item.href} className="block py-2.5 pr-12 font-semibold text-heading">{item.label}</Link>
                  {item.children?.length ? (
                    <details name="mobile-group">
                      <summary aria-label={item.label} className="absolute top-0 right-0 grid size-11 cursor-pointer list-none place-items-center text-brand">
                        <Icon.ChevronDown className="size-5" />
                      </summary>
                      <div className="flex flex-col pb-2 pl-3">
                      {item.children.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          className="border-l-2 border-hairline py-2 pl-4 text-body hover:border-gold-400 hover:text-brand"
                        >
                          {child.label}
                        </Link>
                      ))}
                      </div>
                    </details>
                  ) : null}
                </div>
              ))}

              <Link
                href={`/${locale}/portal`}
                className="mt-4 rounded-full border border-hairline px-5 py-3 text-center font-semibold text-heading"
              >
                {labels.portal}
              </Link>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-1 border-t border-hairline pt-3">
                <LanguageToggle locale={locale} label={labels.language} />
                <ThemeToggle
                  label={labels.theme}
                  lightLabel={labels.themeLight}
                  darkLabel={labels.themeDark}
                  systemLabel={labels.themeSystem}
                />
              </div>
              <a
                className="mt-3 inline-flex items-center gap-2 py-2 text-muted"
                href={`tel:${phoneE164}`}
              >
                <Icon.Phone className="h-4 w-4" />
                {phone}
              </a>
            </nav>
          </Container>
        </div>
      ) : null}
    </>
  );
}
