// src/components/layout/Footer.tsx — contacts, sections of the catalogue and information pages, over
// the elephant of the logo.
import { Link } from "react-router-dom";
import elephant from "@/assets/scene/elephant-night.svg";
import { useLanguage } from "@/contexts/useLanguageHook";
import { furnitureTypes, type FurnitureTypeId } from "@/data/furnitureTypes";
import { CATALOG_PATH, catalogHref } from "@/lib/catalogUrl";
import {
  INSTAGRAM,
  MORE_PHONES,
  SHOP_EMAIL,
  SHOP_PHONE,
  SHOP_PHONE_LABEL,
  TELEGRAM_CHANNEL,
  TELEGRAM_MANAGER,
} from "@/lib/site";

/** The smallest types (a handful of models each) are left to the catalogue. */
const IN_CATALOG_ONLY: FurnitureTypeId[] = ["partitions", "accessories", "chests", "kitchen", "credenzas"];

export function Footer() {
  const { t } = useLanguage();
  const outside = { target: "_blank", rel: "noreferrer" } as const;

  return (
    <footer className="mk-footer">
      <img src={elephant} alt="" className="mk-footer__elephant" loading="lazy" />
      <div className="mk-container mk-footer__columns">
        <div className="mk-footer__column--wide">
          <Link to="/" aria-label={t("nav.home")}>
            <span className="mk-logo" style={{ width: 183, height: 44 }} />
          </Link>
          <p className="mk-footer__about">{t("footer.about")}</p>
          <div className="mk-footer__phones">
            <a href={`tel:${SHOP_PHONE}`}>
              <b>{SHOP_PHONE_LABEL}</b>
            </a>
            {MORE_PHONES.map(({ phone, label }) => (
              <a key={phone} href={`tel:${phone}`}>
                {label}
              </a>
            ))}
          </div>
          <p className="mk-footer__hours">{t("footer.hours")}</p>
        </div>

        <nav aria-labelledby="footer-catalog">
          <h2 id="footer-catalog" className="mk-footer__title">
            {t("nav.catalog")}
          </h2>
          <ul className="mk-footer__list">
            {furnitureTypes
              .filter((type) => !IN_CATALOG_ONLY.includes(type.id))
              .map((type) => (
                <li key={type.id}>
                  <Link to={catalogHref({ type: type.id })}>{t(`furnitureTypes.${type.id}`)}</Link>
                </li>
              ))}
            <li>
              <Link to={CATALOG_PATH}>{t("nav.wholeCatalog")}</Link>
            </li>
            <li>
              <Link to="/series">{t("nav.allSeries")}</Link>
            </li>
          </ul>
        </nav>

        <nav aria-labelledby="footer-buyers">
          <h2 id="footer-buyers" className="mk-footer__title">
            {t("footer.buyers")}
          </h2>
          <ul className="mk-footer__list">
            <li>
              <Link to="/cart">{t("nav.request")}</Link>
            </li>
            <li>
              <Link to="/delivery">{t("footer.delivery")}</Link>
            </li>
            <li>
              <Link to="/delivery#payment">{t("footer.payment")}</Link>
            </li>
            <li>
              <Link to="/delivery#warranty">{t("footer.warranty")}</Link>
            </li>
            <li>
              <Link to="/corporate">{t("nav.business")}</Link>
            </li>
            <li>
              <Link to="/account">{t("header.account")}</Link>
            </li>
          </ul>
        </nav>

        <nav aria-labelledby="footer-company">
          <h2 id="footer-company" className="mk-footer__title">
            {t("footer.aboutUs")}
          </h2>
          <ul className="mk-footer__list">
            <li>
              <Link to="/about">{t("nav.production")}</Link>
            </li>
            <li>
              <Link to="/rooms">{t("nav.rooms")}</Link>
            </li>
            <li>
              <Link to="/delivery#showrooms">{t("footer.showrooms")}</Link>
            </li>
            <li>
              <Link to="/contact">{t("nav.contact")}</Link>
            </li>
          </ul>
        </nav>

        <div>
          <h2 className="mk-footer__title">{t("footer.write")}</h2>
          <ul className="mk-footer__list">
            <li>
              <a href={TELEGRAM_MANAGER} {...outside}>
                {t("footer.telegramManager")}
              </a>
            </li>
            <li>
              <a href={TELEGRAM_CHANNEL} {...outside}>
                {t("footer.telegramChannel")}
              </a>
            </li>
            <li>
              <a href={INSTAGRAM} {...outside}>
                Instagram
              </a>
            </li>
            <li>
              <a href={`mailto:${SHOP_EMAIL}`}>{SHOP_EMAIL}</a>
            </li>
          </ul>
        </div>
      </div>

      <div className="mk-container mk-footer__bottom">
        <span>{t("footer.copyright", { year: new Date().getFullYear() })}</span>
        <Link to="/privacy">{t("legal.privacy.title")}</Link>
        <Link to="/terms">{t("legal.terms.title")}</Link>
      </div>
    </footer>
  );
}
