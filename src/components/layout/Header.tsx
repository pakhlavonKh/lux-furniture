// src/components/layout/Header.tsx — four sections, search, the telephone and the calculation. It lies
// clear on the picture a page begins with, goes away while the page is read downwards and comes back
// with the first move up.
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, Phone, Search as SearchIcon, X } from "lucide-react";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useModalFocus } from "@/hooks/useModalFocus";
import { useCart } from "@/lib/cart";
import { CATALOG_PATH } from "@/lib/catalogUrl";
import { SHOP_PHONE, SHOP_PHONE_LABEL } from "@/lib/site";
import { cn } from "@/lib/utils";
import { LanguageSwitch } from "./LanguageSwitch";
import { Search } from "./Search";

interface NavItem {
  key: string;
  href: string;
  /** Other addresses of the same section. */
  match: string[];
}

const MAIN: NavItem[] = [
  { key: "nav.catalog", href: CATALOG_PATH, match: ["/category/", "/product/", "/series"] },
  { key: "nav.rooms", href: "/rooms", match: ["/rooms"] },
  { key: "nav.production", href: "/about", match: ["/about", "/production"] },
  { key: "nav.business", href: "/corporate", match: ["/corporate", "/b2b"] },
];

const MORE: NavItem[] = [
  { key: "nav.delivery", href: "/delivery", match: ["/delivery", "/payment", "/warranty"] },
  { key: "nav.contact", href: "/contact", match: ["/contact"] },
];

/** Where the page is: at its very top, and whether it is being read downwards. */
function useScroll() {
  const [state, setState] = useState({ top: true, down: false });
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const top = y < 24;
      if (Math.abs(y - last) < 8) {
        setState((s) => (s.top === top ? s : { ...s, top }));
        return;
      }
      const down = y > last && y > 180;
      setState((s) => (s.top === top && s.down === down ? s : { top, down }));
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return state;
}

export function Header({ over }: { over?: boolean }) {
  const { t } = useLanguage();
  const location = useLocation();
  const { count } = useCart();
  const { top, down } = useScroll();
  const [searching, setSearching] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const searchButton = useRef<HTMLButtonElement>(null);

  const closeSearch = useCallback(() => setSearching(false), []);
  useEffect(() => {
    if (!searching) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      searchButton.current?.focus();
      closeSearch();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searching, closeSearch]);

  useEffect(() => setIsLoggedIn(Boolean(localStorage.getItem("authToken"))), [location.pathname]);
  useEffect(() => {
    setMenuOpen(false);
    setSearching(false);
  }, [location.pathname]);

  const isActive = ({ href, match }: NavItem) =>
    location.pathname === href || match.some((prefix) => location.pathname.startsWith(prefix));

  return (
    <>
      <header
        className={cn(
          "mk-header",
          over && top && !searching && "is-clear",
          down && !searching && !menuOpen && "is-hidden"
        )}
      >
        <div className="mk-container mk-header__bar">
          <Link to="/" aria-label={t("nav.home")} className="mk-tap">
            <span className="mk-logo" />
          </Link>

          <nav className="mk-header__menu" aria-label={t("nav.label")}>
            {MAIN.map((item) => (
              <Link key={item.href} to={item.href} viewTransition className={cn("mk-header__link", isActive(item) && "is-active")}>
                {t(item.key)}
              </Link>
            ))}
          </nav>

          <div className="mk-header__side">
            <button
              ref={searchButton}
              type="button"
              className="mk-header__icon"
              aria-label={t("header.search")}
              aria-expanded={searching}
              onClick={() => setSearching(!searching)}
            >
              {searching ? <X size={22} aria-hidden="true" /> : <SearchIcon size={21} aria-hidden="true" />}
            </button>
            <a
              href={`tel:${SHOP_PHONE}`}
              className="mk-header__icon mk-header__call"
              aria-label={`${t("header.callNow")} ${SHOP_PHONE_LABEL}`}
              title={SHOP_PHONE_LABEL}
            >
              <Phone size={20} aria-hidden="true" />
            </a>
            <LanguageSwitch short className="mk-header__lang" />
            <Link to="/cart" className="mk-header__request">
              {t("nav.request")}
              {count > 0 && <span className="mk-num mk-header__count">{count}</span>}
            </Link>
            <button
              type="button"
              className="mk-header__icon mk-header__burger"
              aria-label={t("header.openMenu")}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(true)}
            >
              <Menu size={26} aria-hidden="true" />
            </button>
          </div>
        </div>

        {searching && (
          <div className="mk-search">
            <div className="mk-container">
              <Search id="header-search" autoFocus onDone={closeSearch} />
            </div>
          </div>
        )}
      </header>

      {menuOpen && (
        <PhoneMenu
          account={isLoggedIn ? "/account" : "/login"}
          isActive={isActive}
          onClose={() => setMenuOpen(false)}
        />
      )}
    </>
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
    const wide = window.matchMedia?.("(min-width: 961px)");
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
          <X size={26} aria-hidden="true" />
        </button>
      </div>

      <nav className="mk-container mk-drawer__links" aria-label={t("nav.label")}>
        {MAIN.map((item) => (
          <Link
            key={item.href}
            to={item.href}
            className={cn("mk-drawer__link", isActive(item) && "is-active")}
            onClick={onClose}
          >
            {t(item.key)}
          </Link>
        ))}
      </nav>

      <div className="mk-container mk-drawer__bottom">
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
        <a href={`tel:${SHOP_PHONE}`} className="mk-drawer__phone">
          {SHOP_PHONE_LABEL}
        </a>
        <LanguageSwitch />
      </div>
    </div>
  );
}
