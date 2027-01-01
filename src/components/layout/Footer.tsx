// src/components/layout/Footer.tsx — the telephone, eight links, two messengers.
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/useLanguageHook";
import { CATALOG_PATH } from "@/lib/catalogUrl";
import { INSTAGRAM, SHOP_PHONE, SHOP_PHONE_LABEL, TELEGRAM_MANAGER } from "@/lib/site";
import { LanguageSwitch } from "./LanguageSwitch";

const LINKS = [
  ["nav.catalog", CATALOG_PATH],
  ["nav.series", "/series"],
  ["nav.rooms", "/rooms"],
  ["nav.production", "/about"],
  ["nav.business", "/corporate"],
  ["nav.delivery", "/delivery"],
  ["nav.contact", "/contact"],
  ["header.account", "/account"],
] as const;

export function Footer() {
  const { t } = useLanguage();
  const outside = { target: "_blank", rel: "noreferrer" } as const;

  return (
    <footer className="mk-footer">
      <div className="mk-container mk-footer__main">
        <div>
          <a href={`tel:${SHOP_PHONE}`} className="mk-footer__phone">
            {SHOP_PHONE_LABEL}
          </a>
          <p className="mk-footer__write">
            <a href={TELEGRAM_MANAGER} {...outside}>
              Telegram
            </a>
            <a href={INSTAGRAM} {...outside}>
              Instagram
            </a>
          </p>
        </div>
        <nav aria-label={t("footer.label")}>
          <ul className="mk-footer__links">
            {LINKS.map(([key, href]) => (
              <li key={href}>
                <Link to={href}>{t(key)}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="mk-container mk-footer__bottom">
        <Link to="/" aria-label={t("nav.home")} className="mk-tap">
          <span className="mk-logo" />
        </Link>
        <LanguageSwitch />
        <p className="mk-footer__legal">
          <Link to="/privacy">{t("footer.privacy")}</Link>
          <Link to="/terms">{t("footer.terms")}</Link>
        </p>
      </div>
    </footer>
  );
}
