// src/components/layout/Header.tsx
import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, User, ShoppingBag, Phone, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useCart } from "@/lib/cart";
import { SHOP_PHONE, SHOP_PHONE_LABEL } from "@/lib/site";
import manakuLogo from "@/assets/manaku_logo.png";
import manakuLogoReversed from "@/assets/manaku_logo_white.png";

const DESKTOP_NAV = [
  { key: "navigation.catalog", href: "/", match: ["/catalog", "/category"] },
  { key: "navigation.series", href: "/series", match: ["/series", "/collections"] },
  { key: "navigation.showcase", href: "/showcase", match: ["/showcase"] },
  { key: "navigation.corporate", href: "/corporate", match: ["/corporate", "/b2b"] },
  { key: "navigation.delivery", href: "/delivery", match: ["/delivery", "/payment", "/warranty"] },
  { key: "navigation.contact", href: "/contact", match: ["/contact"] },
];

const MOBILE_NAV = [
  ...DESKTOP_NAV,
  { key: "navigation.projects", href: "/projects", match: ["/projects"] },
  { key: "navigation.about", href: "/about", match: ["/about", "/production"] },
];

export function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const location = useLocation();
  const { language, setLanguage, t } = useLanguage();
  const { count: cartCount } = useCart();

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
    if (href === "/" && location.pathname === "/") return true;
    if (href !== "/" && location.pathname === href) return true;
    return match.some((prefix) => location.pathname.startsWith(prefix));
  };

  const isTransparentTop = location.pathname === "/showcase" && !isScrolled && !isOpen;

  return (
    <header className={cn("mk-header", isScrolled && "mk-header--scrolled", isTransparentTop && "mk-header--inverse")}>
      <nav className="mk-container mk-header__bar" aria-label={t("navigation.catalog")}>
        <Link to="/" className="mk-header__logo" aria-label="Manaku">
          <img src={isTransparentTop ? manakuLogoReversed : manakuLogo} alt="Manaku" />
        </Link>

        <div className="mk-header__nav">
          {DESKTOP_NAV.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className={cn("mk-header__link", isActive(item.href, item.match) && "is-active")}
            >
              {t(item.key)}
            </Link>
          ))}
        </div>

        <div className="mk-header__actions">
          <a href={`tel:${SHOP_PHONE}`} className="mk-header__phone" aria-label={SHOP_PHONE_LABEL}>
            <Phone size={14} aria-hidden="true" />
            <span>{SHOP_PHONE_LABEL}</span>
          </a>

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

          <Link
            to="/cart"
            className="mk-header__icon-btn"
            aria-label={t("header.cart")}
          >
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
