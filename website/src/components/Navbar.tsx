"use client";

import { installScrollLockGuard } from "@/lib/scroll-lock";
import { supportUrlWithLocale } from "@/lib/support-url";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { useHeaderSloganFit } from "@/hooks/useHeaderSloganFit";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { GithubNavLink } from "./OpenSource";
import { NetworkModeSwitch } from "./NetworkModeSwitch";
import { isAppToolRoute } from "@/lib/marketing-routes";
import { Menu, X, ArrowRight, Sun, Moon, ChevronDown } from "lucide-react";
import { HeaderWalletMenu } from "@/components/wallet/HeaderWalletMenu";
import { isProgressStripRoute } from "@/lib/founding/contract";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import { content } from "@/lib/content";
import { bountyCopy } from "@/lib/bounty-content";
import { NETWORK_NAME_BY_LANG } from "@/lib/site";
import { bugReportCopy } from "@/lib/bug-reports/copy";
import type { Language } from "@/lib/preferences";

const FOUNDERS_VERIFY_NAV_LABEL: Record<Language, string> = {
  en: "Founders / Verify",
  ru: "Основатели / Верификация",
  es: "Fundadores / Verificar",
  pt: "Fundadores / Verificar",
  fr: "Fondateurs / Vérifier",
  de: "Gründer / Verifizieren",
  it: "Fondatori / Verifica",
  tr: "Kurucular / Doğrula",
  vi: "Nhà sáng lập / Xác minh",
  id: "Pendiri / Verifikasi",
  zh: "创始人 / 验证",
  ar: "المؤسسون / التحقق",
};

/** Short pill label below xl — the same native word the /founders page uses (never English in a non-en locale). */
const FOUNDERS_NAV_SHORT_LABEL: Record<Language, string> = {
  en: "Founders",
  ru: "Основатели",
  es: "Fundadores",
  pt: "Fundadores",
  fr: "Fondateurs",
  de: "Gründer",
  it: "Fondatori",
  tr: "Kurucular",
  vi: "Nhà sáng lập",
  id: "Pendiri",
  zh: "创始人",
  ar: "المؤسسون",
};

/** Hidden when unset — no Vercel dashboard change required to ship without it. */
const SUPPORT_TG_URL = process.env.NEXT_PUBLIC_SUPPORT_TG_URL;

const NAV_LINK =
  "header-label inline-flex h-11 items-center rounded-lg px-2.5 text-sm font-medium text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink xl:px-3";

/** Themes/labels live with the bar; the button itself is presentational so the
 *  hook is only read in one place. */
function ThemeToggleButton({
  label,
  onToggle,
  className,
}: {
  label: string;
  onToggle: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={label}
      title={label}
      className={
        className ??
        "flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-line bg-surface-2 text-ink-2 transition-colors hover:border-line-strong hover:text-ink"
      }
    >
      {/* CSS-driven so the correct icon is painted before hydration */}
      <Sun className="hidden h-4 w-4 text-warm dark:block" aria-hidden="true" />
      <Moon className="h-4 w-4 text-brand dark:hidden" aria-hidden="true" />
    </button>
  );
}

const HOW_IT_WORKS_HREF = "/how-it-works";
const DISCOVER_HREF = "/discover";
type NavLink = {
  label: string;
  href: string;
  compactOnly?: boolean;
  moreBelowXl?: boolean;
  external?: boolean;
};

function MoreMenu({
  label,
  links,
  getHref,
}: {
  label: string;
  links: NavLink[];
  getHref: (href: string) => string;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (links.length === 0) return null;

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        className={`${NAV_LINK} inline-flex items-center gap-1`}
      >
        {label}
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-ink-3 transition-transform duration-300 ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>
      {open && (
        <>
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 cursor-default bg-transparent"
          />
          <ul
            role="menu"
            aria-label={label}
            className="absolute left-0 top-[calc(100%+0.5rem)] z-50 min-w-[12rem] rounded-xl border border-line bg-canvas-2 p-1.5 shadow-[var(--elev-2)]"
          >
            {links.map((link) => (
              <li
                key={`${link.href}${link.compactOnly ? "-compact" : ""}${link.moreBelowXl ? "-more-xl" : ""}`}
                role="none"
                className={
                  link.compactOnly ? "2xl:hidden" : link.moreBelowXl ? "xl:hidden" : undefined
                }
              >
                <a
                  role="menuitem"
                  href={getHref(link.href)}
                  onClick={() => setOpen(false)}
                  target={link.external ? "_blank" : undefined}
                  rel={link.external ? "noopener noreferrer" : undefined}
                  className="header-label block rounded-lg px-3 py-2 text-sm font-medium text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [portalReady, setPortalReady] = useState(false);
  const { lang, setLang } = useLanguage();
  const { toggleTheme } = useTheme();
  const pathname = usePathname();
  const t = content[lang].nav;
  const bounty = bountyCopy(lang);
  const foundersVerifyLabel = FOUNDERS_VERIFY_NAV_LABEL[lang] ?? FOUNDERS_VERIFY_NAV_LABEL.en;
  const foundersShortLabel = FOUNDERS_NAV_SHORT_LABEL[lang] ?? FOUNDERS_NAV_SHORT_LABEL.en;
  const foundersVerifyLink: NavLink = { label: foundersVerifyLabel, href: "/founders" };
  const bountyLink: NavLink = { label: bounty.navLabel, href: "/bounty" };
  const supportLabel = bugReportCopy[lang].supportLink;
  const supportLink: NavLink[] = SUPPORT_TG_URL
    ? [{ label: supportLabel, href: supportUrlWithLocale(SUPPORT_TG_URL, lang), external: true }]
    : [];
  const howItWorksLink = t.links.find((link) => link.href === HOW_IT_WORKS_HREF);
  const discoverLink = t.links.find((link) => link.href === DISCOVER_HREF);
  const moreMenuLinks = [
    ...(howItWorksLink ? [{ ...howItWorksLink, compactOnly: true as const }] : []),
    ...(discoverLink ? [{ ...discoverLink, compactOnly: true as const }] : []),
    { ...bountyLink, moreBelowXl: true as const },
    ...t.moreLinks,
    ...supportLink,
  ];
  const sheetLinks: NavLink[] = [...t.links, bountyLink, ...t.moreLinks, ...supportLink];

  const getHref = (href: string) => (pathname !== "/" && href.startsWith("#") ? `/${href}` : href);

  useEffect(() => {
    setPortalReady(true);
  }, []);

  // Site-wide: while the sheet is closed, clear any stale scroll lock (wallet
  // in-app browsers can background the page mid-lock for a native warning).
  useEffect(() => {
    if (open) return;
    return installScrollLockGuard();
  }, [open]);

  // Lock body scroll + allow Escape to dismiss the mobile sheet.
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      // Always clear (never restore a possibly stale "hidden").
      document.body.style.removeProperty("overflow");
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Dismiss the mobile sheet whenever the route changes (adjust state during
  // render rather than in an effect).
  const [routeWhenOpened, setRouteWhenOpened] = useState(pathname);
  if (open && routeWhenOpened !== pathname) {
    setRouteWhenOpened(pathname);
    setOpen(false);
  }

  const toggleMenu = () => {
    setRouteWhenOpened(pathname);
    setOpen((value) => !value);
  };

  const sloganRef = useHeaderSloganFit(`${lang}:${t.slogan}`);

  useLayoutEffect(() => {
    const applyBrandAnchorMinWidth = () => {
      const anchor = document.querySelector<HTMLElement>(".header-brand-anchor");
      if (!anchor) return;

      if (window.innerWidth < 768) {
        anchor.style.removeProperty("min-width");
        return;
      }

      const lockup = anchor.querySelector<HTMLElement>('[data-testid="header-brand-lockup"]');
      const slogan = anchor.querySelector<HTMLElement>('[data-testid="header-brand-slogan"]');
      if (!lockup || !slogan) return;

      const isPainted = (el: HTMLElement | null) => {
        if (!el) return false;
        const st = getComputedStyle(el);
        return st.display !== "none" && st.visibility !== "hidden";
      };
      const paintedContentRight = (el: HTMLElement | null, anchorLeft: number) => {
        if (!el || !isPainted(el)) return 0;
        const range = document.createRange();
        range.selectNodeContents(el);
        let right = 0;
        for (const rect of Array.from(range.getClientRects())) {
          right = Math.max(right, rect.right);
        }
        if (right <= 0) return 0;
        // A small gap so a long tagline cannot sit under the Founders pill.
        return Math.ceil(right - anchorLeft + 8);
      };

      const anchorLeft = anchor.getBoundingClientRect().left;
      const tagline = anchor.querySelector<HTMLElement>('[data-testid="header-brand-tagline"]');
      const sloganW = isPainted(slogan) ? slogan.scrollWidth : 0;
      const w = Math.ceil(
        Math.max(
          sloganW,
          lockup.getBoundingClientRect().width,
          paintedContentRight(tagline, anchorLeft),
        ),
      );
      if (w > 0) {
        anchor.style.minWidth = `${w}px`;
      }
    };

    applyBrandAnchorMinWidth();
    window.addEventListener("resize", applyBrandAnchorMinWidth);
    return () => {
      window.removeEventListener("resize", applyBrandAnchorMinWidth);
      const anchor = document.querySelector<HTMLElement>(".header-brand-anchor");
      anchor?.style.removeProperty("min-width");
    };
  }, [lang, t.slogan]);

  const showFoundingProgressSlot = isProgressStripRoute(pathname || "/");
  const showNetworkMode = isAppToolRoute(pathname);

  return (
    <>
    <header className="glass-bar sticky top-[var(--founding-topbar-h,0px)] z-50 border-b border-line">
      <div
        dir="ltr"
        className="header-bar-row mx-auto flex h-14 max-w-7xl flex-nowrap items-center gap-1.5 px-3 py-0 max-[639px]:gap-1.5 sm:gap-2 sm:px-6 lg:h-[4.5rem] lg:gap-3 lg:px-6 xl:gap-3 xl:px-8"
      >
        {/* Brand — lockup + tagline under PEOPLE; localized slogan below the
            whole block, left-aligned with the symbol (footer layout). */}
        <Link
          href="/"
          aria-label={t.brandAria}
          className="header-brand-anchor group flex min-w-0 max-md:max-w-[min(46%,10.5rem)] shrink-0 items-center md:flex-1 lg:max-w-none lg:flex-none"
        >
          <div
            className="header-brand-mobile flex min-w-0 items-center md:hidden"
            dir="ltr"
            data-testid="header-brand-mobile"
          >
            <div className="header-brand-lockup" data-testid="header-brand-lockup-mobile">
              <Logo
                alt={t.logoAlt}
                className="h-full w-auto max-w-none transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </div>
          </div>
          <div
            className="header-brand-bundle hidden w-full min-w-0 md:grid"
            dir="ltr"
          >
            <div className="header-brand-lockup-column">
              <div className="header-brand-lockup" data-testid="header-brand-lockup">
                <Logo
                  alt={t.logoAlt}
                  className="h-full w-auto max-w-none transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="header-brand-lines">
                <span className="header-brand-tagline" data-testid="header-brand-tagline">
                  {NETWORK_NAME_BY_LANG[lang]}
                </span>
              </div>
            </div>
            <span
              ref={sloganRef}
              data-testid="header-brand-slogan"
              data-lang={lang}
              data-expected={t.slogan}
              className="header-brand-slogan lg:hidden xl:block"
              style={{ "--slogan-chars": String(t.slogan.length) } as CSSProperties}
            >
              {t.slogan}
            </span>
          </div>
        </Link>

        {/* Desktop navigation — lg is 1024px. How It Works and Discover move into
            More below 2xl (not xl): the bar's content width exceeds the
            max-w-7xl container exactly at the xl breakpoint (1280px, same as
            max-w-7xl itself, so there's no slack), which overflowed the page
            by ~27px when these two were inline there. 2xl (1536px) has real
            room to spare. Earn PPL only goes inline from xl: at 1024px it
            pushed the long-locale header into the sign-in button, so below xl
            it lives in More (like the sheet, which always lists it). The
            Founders / Verify pill likewise uses a short native-language
            label (the same word as the /founders page; never leftover English)
            below xl, and the brand slogan stays hidden until xl so a long DE
            line cannot push Sign in past the viewport edge. The brand lockup
            reserves width for a long native tagline so it cannot overlap that pill. */}
        <nav
          aria-label={content[lang].a11y.navPrimary}
          className="header-primary-nav hidden shrink items-center gap-0.5 lg:flex lg:pl-4 xl:gap-1 xl:pl-5 2xl:pl-6"
        >
          <Link
            href={foundersVerifyLink.href}
            data-testid="nav-founders-verify"
            className="header-label mr-1 inline-flex h-10 items-center rounded-full border border-warm/45 bg-warm/15 px-3 text-sm font-semibold text-ink shadow-[var(--elev-1)] transition-colors hover:border-warm hover:bg-warm/25 xl:px-3.5"
          >
            <span className="xl:hidden">{foundersShortLabel}</span>
            <span className="hidden xl:inline">{foundersVerifyLink.label}</span>
          </Link>
          {t.links.map((link) => (
            <a
              key={link.href}
              href={getHref(link.href)}
              className={
                link.href === HOW_IT_WORKS_HREF || link.href === DISCOVER_HREF
                  ? NAV_LINK.replace("inline-flex", "hidden 2xl:inline-flex")
                  : NAV_LINK
              }
            >
              {link.label}
            </a>
          ))}
          <a href={bountyLink.href} className={NAV_LINK.replace("inline-flex", "hidden xl:inline-flex")}>
            {bountyLink.label}
          </a>
          <MoreMenu label={t.moreLabel} links={moreMenuLinks} getHref={getHref} />
        </nav>

        <div className="header-utilities ml-auto flex shrink-0 items-center gap-1.5 lg:gap-2">
          {/* Utilities only from 1024 up. The account action is the single
              «Sign in» wallet button in HeaderWalletMenu below — Join lives in
              the homepage hero, and Become a partner in the footer, Growth
              block, and the <1024 sheet. */}
          <div className="hidden items-center gap-1.5 lg:flex xl:gap-2">
            <GithubNavLink />
            {showNetworkMode ? <NetworkModeSwitch /> : null}
            <LanguageSwitcher value={lang} onChange={setLang} label={t.languageLabel} />
            <ThemeToggleButton label={t.themeToggle} onToggle={toggleTheme} />
          </div>

          <div className="hidden lg:block">
            <HeaderWalletMenu layout="desktop" />
          </div>

          <div className="flex shrink-0 items-center gap-1.5 lg:hidden">
            <HeaderWalletMenu layout="mobile-bar" />
            <LanguageSwitcher
              value={lang}
              onChange={setLang}
              label={t.languageLabel}
              size="compact"
            />
            <ThemeToggleButton
              label={t.themeToggle}
              onToggle={toggleTheme}
              className="header-utility-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-surface-2 text-ink-2 transition-colors hover:border-line-strong hover:text-ink"
            />
            <button
              type="button"
              onClick={toggleMenu}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? t.closeLabel : t.menuLabel}
              className="header-utility-btn flex h-9 w-9 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-lg border border-line bg-surface-2 text-ink-2"
            >
              {open ? (
                <X className="pointer-events-none h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="pointer-events-none h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile sheet — portaled to body so fixed positioning is not broken by
          `.glass-bar` backdrop-filter on the sticky header (iOS Safari). */}
      {open && portalReady
        ? createPortal(
            <>
              <button
                type="button"
                tabIndex={-1}
                aria-hidden="true"
                onClick={() => setOpen(false)}
                className="fixed inset-0 top-14 z-[55] cursor-default bg-black/30 lg:hidden"
              />
              <div
                id="mobile-menu"
                className="fixed inset-x-0 top-14 z-[60] max-h-[calc(100dvh-3.5rem)] overflow-y-auto overscroll-contain border-t border-line bg-canvas pb-[max(1.25rem,env(safe-area-inset-bottom))] lg:hidden"
              >
                <nav aria-label={content[lang].a11y.navMobile} className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
                  <ul className="flex flex-col">
                    <li>
                      <Link
                        href={foundersVerifyLink.href}
                        onClick={() => setOpen(false)}
                        data-testid="nav-founders-verify-mobile"
                        className="mb-2 flex items-center justify-between gap-4 rounded-2xl border border-warm/45 bg-warm/15 px-4 py-3.5 text-lg font-bold text-ink"
                      >
                        {foundersVerifyLink.label}
                        <ArrowRight className="h-4 w-4 shrink-0 text-warm" />
                      </Link>
                    </li>
                    {sheetLinks.map((link) => (
                      <li key={link.href}>
                        <a
                          href={getHref(link.href)}
                          onClick={() => setOpen(false)}
                          target={link.external ? "_blank" : undefined}
                          rel={link.external ? "noopener noreferrer" : undefined}
                          className="flex items-center justify-between gap-4 border-b border-line py-4 text-lg font-semibold text-ink"
                        >
                          {link.label}
                          <ArrowRight className="h-4 w-4 shrink-0 text-ink-3" />
                        </a>
                      </li>
                    ))}
                    <li>
                      <Link
                        href="/bounty"
                        onClick={() => setOpen(false)}
                        className="flex items-center justify-between gap-4 border-b border-line py-4 text-lg font-semibold text-ink"
                      >
                        {t.becomePartner}
                        <ArrowRight className="h-4 w-4 shrink-0 text-ink-3" />
                      </Link>
                    </li>
                  </ul>

                  <p className="mono-label mt-8 text-ink-3">{t.protocolLabel}</p>
                  <ul className="mt-3 grid gap-2">
                    {t.protocolLinks.map((link) => (
                      <li key={link.label}>
                        <a
                          href={getHref(link.href)}
                          onClick={() => setOpen(false)}
                          className="block rounded-xl border border-line bg-surface px-4 py-3 text-sm text-ink-2"
                        >
                          {link.label}
                        </a>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-8 flex flex-col gap-4 border-t border-line pt-6 pb-8">
                    {showNetworkMode ? (
                      <div>
                        <NetworkModeSwitch />
                      </div>
                    ) : null}
                    <HeaderWalletMenu layout="mobile-sheet" onDismiss={() => setOpen(false)} />
                  </div>
                </nav>
              </div>
            </>,
            document.body
          )
        : null}
    </header>
    {showFoundingProgressSlot ? <div id="founding-progress-slot" /> : null}
    </>
  );
}
