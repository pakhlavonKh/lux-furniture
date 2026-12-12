// src/components/layout/Header.tsx — slim header: logo, search bar, phone, language switcher, account, cart.
import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, User, ShoppingBag, Phone, ChevronRight, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useCart } from "@/lib/cart";
import { SHOP_PHONE, SHOP_PHONE_LABEL } from "@/lib/site";
import manakuLogo from "@/assets/manaku_logo.png";

const MOBILE_NAV = [
  { key: "navigation.catalog", href: "/", match: [] as string[] },
  { key: "navigation.series", href: "/series", match: ["/series", "/collections"] },
  { key: "navigation.projects", href: "/projects", match: ["/projects"] },
  { key: "navigation.corporate", href: "/corporate", match: ["/corporate", "/b2b"] },
  { key: "navigation.delivery", href: "/delivery", match: ["/delivery", "/payment", "/warranty"] },
  { key: "navigation.about", href: "/about", match: ["/about", "/production"] },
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

  const urlQuery =
    location.pathname === "/" ? new URLSearchParams(location.search).get("q") || "" : "";
  const [query, setQuery] = useState(urlQuery);
  useEffect(() => setQuery(urlQuery), [urlQuery]);

  useEffect(() => {
    setIsLoggedIn(Boolean(localStorage.getItem("authToken")));
  }, [location.pathname]);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 24);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!isOpen) {
      document.body.style.overflow = "";
      return;
    }
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  const isActive = (href: string, match: string[]) => {
    if (href === "/") return location.pathname === "/";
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
    navigate({ pathname: "/", search: `?${next.toString()}` });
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
      navigate({ pathname: "/", search: `?${next.toString()}` }, { replace: true });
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
      <Search size={16} aria-hidden="true" className="mk-header__search-icon" />
      <input
        id={`header-search-${idSuffix}`}
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t("header.search")}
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
    <div className="mk-lang-switch" role="group" aria-label="Language">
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
    <header className={cn("mk-header", isScrolled && "mk-header--scrolled")}>
      <nav className="mk-container mk-header__bar" aria-label={t("navigation.catalog")}>
        <Link to="/" className="mk-header__logo" aria-label="Manaku">
          <img src={manakuLogo} alt="Manaku" />
        </Link>

        <div className="mk-header__nav">
          {searchForm("desktop")}
        </div>

        <div className="mk-header__actions">
          <a href={`tel:${SHOP_PHONE}`} className="mk-header__phone" aria-label={SHOP_PHONE_LABEL}>
            <Phone size={14} aria-hidden="true" />
            <span>{SHOP_PHONE_LABEL}</span>
          </a>

          {langSwitch}

          <Link
            to={isLoggedIn ? "/account" : "/login"}
            className="mk-header__icon-btn"
            title={t("header.account")}
            aria-label={t("header.account")}
          >
            <User size={20} />
          </Link>

          <Link
            to="/cart"
            className="mk-header__icon-btn"
            title={t("header.cart")}
            aria-label={t("header.cart")}
          >
            <ShoppingBag size={20} />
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
            <a href={`tel:${SHOP_PHONE}`} className="mk-btn mk-btn--primary" style={{ width: "100%" }}>
              <Phone size={16} aria-hidden="true" />
              {SHOP_PHONE_LABEL}
            </a>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem" }}>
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
