// src/components/layout/Header.tsx — brand-teal top bar (contacts, series and offers links),
// then a frosted white bar with logo, menu, rounded search, phone, language switcher, account and cart.
// Hovering or focusing "Catalog" on desktop opens the furniture-type panel (CatalogMegaMenu).
import { useState, useEffect, useRef, useCallback } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, User, ShoppingBag, Phone, ChevronDown, ChevronRight, Search, Mail, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useCart } from "@/lib/cart";
import { lockPageScroll } from "@/lib/scrollLock";
import { SHOP_EMAIL, SHOP_PHONE, SHOP_PHONE_LABEL } from "@/lib/site";
import manakuLogo from "@/assets/manaku_logo.png";
import { CatalogMegaMenu } from "./CatalogMegaMenu";

const MAIN_MENU = [
  { key: "navigation.catalog", href: "/", match: [] as string[] },
  { key: "navigation.series", href: "/series", match: ["/series", "/collections"] },
  { key: "navigation.projects", href: "/projects", match: ["/projects"] },
  { key: "navigation.about", href: "/about", match: ["/about", "/production"] },
];

const MOBILE_NAV = [
  ...MAIN_MENU,
  { key: "navigation.corporate", href: "/corporate", match: ["/corporate", "/b2b"] },
  { key: "navigation.delivery", href: "/delivery", match: ["/delivery", "/payment", "/warranty"] },
  { key: "navigation.contact", href: "/contact", match: ["/contact"] },
];

export function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { language, setLanguage, t } = useLanguage();
  const { count: cartCount } = useCart();

  // Catalog menu (desktop): opens on hover/focus of "Catalog" and closes with a short delay,
  // so the pointer can travel from the link into the panel.
  const [megaOpen, setMegaOpen] = useState(false);
  const closeTimer = useRef<number>();
  const openMega = useCallback(() => {
    window.clearTimeout(closeTimer.current);
    setMegaOpen(true);
  }, []);
  const closeMegaSoon = useCallback(() => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setMegaOpen(false), 160);
  }, []);
  const closeMega = useCallback(() => {
    window.clearTimeout(closeTimer.current);
    setMegaOpen(false);
  }, []);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  useEffect(() => {
    if (!megaOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeMega();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [megaOpen, closeMega]);

  const urlQuery =
    location.pathname === "/" ? new URLSearchParams(location.search).get("q") || "" : "";
  const [query, setQuery] = useState(urlQuery);
  useEffect(() => setQuery(urlQuery), [urlQuery]);

  useEffect(() => {
    setIsLoggedIn(Boolean(localStorage.getItem("authToken")));
  }, [location.pathname]);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 24);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
    setMegaOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => (isOpen ? lockPageScroll() : undefined), [isOpen]);

  const isActive = (href: string, match: string[]) => {
    if (href === "/") return location.pathname === "/" || location.pathname.startsWith("/category/");
    return location.pathname === href || match.some((prefix) => location.pathname.startsWith(prefix));
  };

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    const next = new URLSearchParams(location.pathname === "/" ? location.search : "");
    if (q) next.set("q", q);
    else next.delete("q");
    next.delete("page");
    next.delete("lang");
    next.set("lang", language);
    // The results of the same query are usually on the screen already (search as you type).
    navigate(
      { pathname: "/", search: `?${next.toString()}`, hash: "catalogue" },
      { replace: location.pathname === "/" && q === urlQuery }
    );
    setIsOpen(false);
  };

  useEffect(() => {
    if (location.pathname !== "/") return;
    const id = setTimeout(() => {
      if (query.trim() === urlQuery) return;
      const next = new URLSearchParams(location.search);
      if (query.trim()) next.set("q", query.trim());
      else next.delete("q");
      next.delete("page");
      next.delete("lang");
      next.set("lang", language);
      // The first letters open the results as a new step, further typing only refines it.
      navigate({ pathname: "/", search: `?${next.toString()}` }, { replace: Boolean(urlQuery) });
    }, 250);
    return () => clearTimeout(id);
  }, [query, urlQuery, location.pathname, location.search, language, navigate]);

  const clearHeaderSearch = () => {
    setQuery("");
    if (location.pathname === "/") {
      const next = new URLSearchParams(location.search);
      next.delete("q");
      next.delete("page");
      next.delete("lang");
      next.set("lang", language);
      navigate({ pathname: "/", search: `?${next.toString()}` }, { replace: true });
    }
  };

  const searchForm = (idSuffix: string) => (
    <form className="mk-header__search" role="search" onSubmit={submitSearch}>
      <Search size={20} aria-hidden="true" className="mk-header__search-icon" />
      <input
        id={`header-search-${idSuffix}`}
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t("mh.header.searchShort")}
        aria-label={t("header.search")}
      />
      {query && (
        <button
          type="button"
          className="mk-header__search-clear"
          onClick={clearHeaderSearch}
          aria-label={t("common.close")}
        >
          <X size={15} aria-hidden="true" />
        </button>
      )}
    </form>
  );

  const langSwitch = (
    <div className="mk-lang-switch" role="group" aria-label={t("mh.language")}>
      {(["ru", "uz", "en"] as const).map((lang) => (
        <button
          key={lang}
          type="button"
          onClick={() => setLanguage(lang)}
          className={cn("mk-lang-btn", language === lang && "is-active")}
        >
          {lang === "ru" ? "РУ" : lang.toUpperCase()}
        </button>
      ))}
    </div>
  );

  return (
    <header
      className={cn("mk-header", isScrolled && "mk-header--scrolled")}
      onMouseLeave={closeMegaSoon}
    >
      <div className="mk-topbar">
        <div className="mk-container mk-topbar__inner">
          <div className="mk-topbar__contacts">
            <a href={`tel:${SHOP_PHONE}`}>
              <Phone size={15} aria-hidden="true" />
              <span>{SHOP_PHONE_LABEL}</span>
            </a>
            <a href={`mailto:${SHOP_EMAIL}`}>
              <Mail size={15} aria-hidden="true" />
              <span>{SHOP_EMAIL}</span>
            </a>
            <span className="mk-topbar__item">
              <Clock size={15} aria-hidden="true" />
              {t("mh.hoursShort")}
            </span>
          </div>
          <div className="mk-topbar__pills">
            <Link to="/series" className="mk-pill mk-pill--ghost">
              {t("breadcrumb.series")}
            </Link>
            <Link to="/?discounted=1#catalogue" className="mk-pill mk-pill--light">
              <span className="mk-pill__dot" aria-hidden="true" />
              {t("discounts.discountedProducts")}
            </Link>
          </div>
        </div>
      </div>

      <nav className="mk-container mk-header__bar" aria-label={t("navigation.catalog")}>
        <Link to="/" className="mk-header__logo" aria-label="Manaku">
          <img src={manakuLogo} alt="Manaku" />
        </Link>

        <div className="mk-header__menu">
          {MAIN_MENU.map((item) => {
            const isCatalog = item.href === "/";
            return (
              <Link
                key={item.href}
                to={item.href}
                onMouseEnter={isCatalog ? openMega : closeMega}
                onFocus={isCatalog ? openMega : undefined}
                {...(isCatalog && {
                  "aria-haspopup": "true" as const,
                  "aria-expanded": megaOpen,
                  "aria-controls": "catalog-mega-menu",
                })}
                className={cn(
                  "mk-header__menu-link",
                  isCatalog && "mk-header__menu-link--catalog",
                  isActive(item.href, item.match) && "is-active",
                )}
              >
                {t(item.key)}
                {isCatalog && <ChevronDown size={14} aria-hidden="true" className="mk-header__menu-chevron" />}
              </Link>
            );
          })}
        </div>

        <div className="mk-header__nav" onMouseEnter={closeMega}>
          {searchForm("desktop")}
        </div>

        <div className="mk-header__actions">
          <a href={`tel:${SHOP_PHONE}`} className="mk-header__phone">
            <span className="mk-header__phone-icon" aria-hidden="true">
              <Phone size={15} />
            </span>
            {SHOP_PHONE_LABEL}
          </a>

          {langSwitch}

          <Link
            to={isLoggedIn ? "/account" : "/login"}
            className="mk-header__icon-btn"
            title={t("header.account")}
            aria-label={t("header.account")}
          >
            <User size={21} />
          </Link>

          <Link
            to="/cart"
            className="mk-header__icon-btn"
            title={t("header.cart")}
            aria-label={t("header.cart")}
          >
            <ShoppingBag size={21} />
            {cartCount > 0 && <span className="mk-header__badge">{cartCount}</span>}
          </Link>
        </div>

        <div className="mk-header__mobile-controls">
          <a
            href={`tel:${SHOP_PHONE}`}
            className="mk-header__icon-btn"
            aria-label={`${t("header.callNow")} ${SHOP_PHONE_LABEL}`}
          >
            <Phone size={20} />
          </a>

          <Link to="/cart" className="mk-header__icon-btn" aria-label={t("header.cart")}>
            <ShoppingBag size={20} />
            {cartCount > 0 && <span className="mk-header__badge">{cartCount}</span>}
          </Link>

          <button
            type="button"
            onClick={() => setIsOpen((v) => !v)}
            aria-label={isOpen ? t("header.closeMenu") : t("header.openMenu")}
            aria-expanded={isOpen}
            className="mk-burger"
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      <CatalogMegaMenu
        open={megaOpen}
        onClose={closeMega}
        onPointerEnter={openMega}
        onPointerLeave={closeMegaSoon}
      />

      {isOpen && (
        <div className="mk-mobile-drawer">
          {searchForm("mobile")}

          <div className="mk-mobile-drawer__links">
            {MOBILE_NAV.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className={cn("mk-mobile-drawer__link", isActive(item.href, item.match) && "is-active")}
                onClick={() => setIsOpen(false)}
              >
                <span>{t(item.key)}</span>
                <ChevronRight size={18} aria-hidden="true" />
              </Link>
            ))}
          </div>

          <div className="mk-mobile-drawer__footer">
            <a href={`tel:${SHOP_PHONE}`} className="mk-btn mk-btn--primary mk-mobile-drawer__call">
              <Phone size={16} aria-hidden="true" />
              {SHOP_PHONE_LABEL}
            </a>

            <div className="mk-mobile-drawer__row">
              {langSwitch}

              <Link
                to={isLoggedIn ? "/account" : "/login"}
                className="mk-btn mk-btn--subtle"
                onClick={() => setIsOpen(false)}
              >
                <User size={16} aria-hidden="true" />
                {t("header.account")}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
