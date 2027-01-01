// src/components/layout/Header.tsx — lies on the coloured scene of the page. It goes away while the
// page is read downwards and comes back with the first move up.
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, Phone, Search as SearchIcon, User, X } from "lucide-react";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useModalFocus } from "@/hooks/useModalFocus";
import { useCart } from "@/lib/cart";
import { CATALOG_PATH } from "@/lib/catalogUrl";
import { SHOP_PHONE, SHOP_PHONE_LABEL } from "@/lib/site";
import { cn } from "@/lib/utils";
import { CatalogMegaMenu } from "./CatalogMegaMenu";
import { Search } from "./Search";

interface NavItem {
  key: string;
  href: string;
  /** Other addresses of the same section. */
  match: string[];
}

const MAIN: NavItem[] = [
  { key: "nav.catalog", href: CATALOG_PATH, match: ["/category/", "/product/"] },
  { key: "nav.series", href: "/series", match: ["/series", "/collections"] },
  { key: "nav.rooms", href: "/rooms", match: ["/rooms"] },
  { key: "nav.production", href: "/about", match: ["/about", "/production"] },
  { key: "nav.business", href: "/corporate", match: ["/corporate", "/b2b"] },
];

const MORE: NavItem[] = [
  { key: "nav.delivery", href: "/delivery", match: ["/delivery", "/payment", "/warranty"] },
  { key: "nav.contact", href: "/contact", match: ["/contact"] },
];

/** True while the page is scrolled down. */
function useScrolledDown() {
  const [down, setDown] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 8) return;
      setDown(y > last && y > 180);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return down;
}

export function Header() {
  const { t } = useLanguage();
  const location = useLocation();
  const { count } = useCart();
  const scrolledDown = useScrolledDown();
  const [panel, setPanel] = useState<"catalog" | "search" | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const searchButton = useRef<HTMLButtonElement>(null);

  // The types open on hover and focus, and close with a short delay, so that the pointer can travel
  // from the word into the panel.
  const closeTimer = useRef<number>();
  const openCatalog = useCallback(() => {
    window.clearTimeout(closeTimer.current);
    setPanel("catalog");
  }, []);
  const closeSoon = useCallback(() => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setPanel((p) => (p === "catalog" ? null : p)), 160);
  }, []);
  const close = useCallback(() => {
    window.clearTimeout(closeTimer.current);
    setPanel(null);
  }, []);
  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  useEffect(() => {
    if (!panel) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (panel === "search") searchButton.current?.focus();
      close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [panel, close]);

  useEffect(() => setIsLoggedIn(Boolean(localStorage.getItem("authToken"))), [location.pathname]);

  useEffect(() => {
    setMenuOpen(false);
    setPanel(null);
  }, [location.pathname]);

  const isActive = ({ href, match }: NavItem) =>
    location.pathname === href || match.some((prefix) => location.pathname.startsWith(prefix));
  const account = isLoggedIn ? "/account" : "/login";

  return (
    <>
      <header
        className={cn("mk-header", scrolledDown && !panel && !menuOpen && "is-hidden")}
        onMouseLeave={closeSoon}
      >
        <div className="mk-container mk-header__bar">
          <Link to="/" aria-label={t("nav.home")} className="mk-tap">
            <span className="mk-logo" />
          </Link>

          <nav className="mk-header__menu" aria-label={t("nav.label")}>
            {MAIN.map((item) => {
              const isCatalog = item.href === CATALOG_PATH;
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className={cn("mk-header__link", isActive(item) && "is-active")}
                  onClick={close}
                  onMouseEnter={isCatalog ? openCatalog : closeSoon}
                  onFocus={isCatalog ? openCatalog : close}
                  {...(isCatalog && { "aria-expanded": panel === "catalog", "aria-controls": "catalog-menu" })}
                >
                  {t(item.key)}
                </Link>
              );
            })}
          </nav>

          <div className="mk-header__side" onMouseEnter={closeSoon}>
            <a href={`tel:${SHOP_PHONE}`} className="mk-header__phone">
              {SHOP_PHONE_LABEL}
            </a>
            <LanguageSwitch />
            <div className="mk-header__icons">
              <button
                ref={searchButton}
                type="button"
                className="mk-header__icon mk-header__icon--search"
                aria-label={t("header.search")}
                aria-expanded={panel === "search"}
                onClick={() => setPanel(panel === "search" ? null : "search")}
              >
                {panel === "search" ? <X size={24} aria-hidden="true" /> : <SearchIcon size={23} aria-hidden="true" />}
              </button>
              <a
                href={`tel:${SHOP_PHONE}`}
                className="mk-header__icon mk-header__call"
                aria-label={`${t("header.callNow")} ${SHOP_PHONE_LABEL}`}
              >
                <Phone size={22} aria-hidden="true" />
              </a>
              <Link to={account} className="mk-header__icon mk-header__account" aria-label={t("header.account")}>
                <User size={24} aria-hidden="true" />
              </Link>
            </div>
            <Link to="/cart" className="mk-header__request">
              {t("nav.request")}
              {count > 0 && <span className="mk-num">{count}</span>}
            </Link>
            <button
              type="button"
              className="mk-header__icon mk-header__burger"
              aria-label={t("header.openMenu")}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(true)}
            >
              <Menu size={28} aria-hidden="true" />
            </button>
          </div>
        </div>

        {panel === "catalog" && <CatalogMegaMenu onClose={close} onPointerEnter={openCatalog} />}
        {panel === "search" && (
          <div className="mk-search">
            <div className="mk-container">
              <Search id="header-search" autoFocus onDone={close} />
            </div>
          </div>
        )}
      </header>

      {menuOpen && (
        <PhoneMenu account={account} isActive={isActive} onClose={() => setMenuOpen(false)} />
      )}
    </>
  );
}

function LanguageSwitch() {
  const { language, setLanguage, t } = useLanguage();
  return (
    <div className="mk-lang" role="group" aria-label={t("header.language")}>
      {(["ru", "uz", "en"] as const).map((lang) => (
        <button
          key={lang}
          type="button"
          className="mk-lang__item"
          aria-pressed={language === lang}
          onClick={() => setLanguage(lang)}
        >
          <span>{lang === "ru" ? "РУ" : lang.toUpperCase()}</span>
        </button>
      ))}
    </div>
  );
}

interface PhoneMenuProps {
  account: string;
  isActive: (item: NavItem) => boolean;
  onClose: () => void;
}

function PhoneMenu({ account, isActive, onClose }: PhoneMenuProps) {
  const { t } = useLanguage();
  const ref = useRef<HTMLDivElement>(null);
  useModalFocus(true, ref, onClose);

  // A wide window (a turned tablet) has the menu in the header.
  useEffect(() => {
    const wide = window.matchMedia?.("(min-width: 1121px)");
    const onChange = () => wide?.matches && onClose();
    wide?.addEventListener?.("change", onChange);
    return () => wide?.removeEventListener?.("change", onChange);
  }, [onClose]);

  return (
    <div ref={ref} className="mk-drawer" role="dialog" aria-modal="true" aria-label={t("nav.label")}>
      <div className="mk-container mk-drawer__top">
        <Link to="/" aria-label={t("nav.home")} className="mk-tap" onClick={onClose}>
          <span className="mk-logo" />
        </Link>
        <button type="button" className="mk-header__icon" aria-label={t("header.closeMenu")} onClick={onClose}>
          <X size={28} aria-hidden="true" />
        </button>
      </div>

      <div className="mk-container">
        <Search id="menu-search" onDone={onClose} />
        <nav className="mk-drawer__links" aria-label={t("nav.label")}>
          {MAIN.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className={cn("mk-drawer__link", isActive(item) && "is-active")}
              onClick={onClose}
            >
              <span>{t(item.key)}</span>
            </Link>
          ))}
        </nav>
        <div className="mk-drawer__more">
          {MORE.map((item) => (
            <Link key={item.href} to={item.href} onClick={onClose}>
              {t(item.key)}
            </Link>
          ))}
          <Link to={account} onClick={onClose}>
            {t("header.account")}
          </Link>
        </div>
      </div>

      <div className="mk-container mk-drawer__bottom">
        <a href={`tel:${SHOP_PHONE}`} className="mk-drawer__phone">
          {SHOP_PHONE_LABEL}
        </a>
        <LanguageSwitch />
      </div>
    </div>
  );
}
