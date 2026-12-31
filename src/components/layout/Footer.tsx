// src/components/layout/Footer.tsx — deep brand-teal footer: link columns, contacts on the right,
// the white logo at the bottom and the "m" mark as a faint watermark.
import { Link } from "react-router-dom";
import { Mail, MapPin, Phone } from "lucide-react";
import { useLanguage } from "@/contexts/useLanguageHook";
import { SHOP_EMAIL, SHOP_PHONE, SHOP_PHONE_LABEL } from "@/lib/site";
import { SUPPORTED_PAYMENT_METHODS } from "@/data/mockFrontendData";
import { ROOM_USE_CASES } from "@/data/catalogueConfig";
import { furnitureTypes, type FurnitureTypeId } from "@/data/furnitureTypes";
import { useSeries } from "@/hooks/useSeries";
import { localized } from "@/lib/catalog";
import { BrandGlyph } from "@/components/brand/BrandMark";
import manakuLogoWhite from "@/assets/manaku_logo_white.png";

/** The smallest types (a handful of products each) are left to the catalog menu. */
const MENU_ONLY: FurnitureTypeId[] = ["partitions", "accessories", "chests", "kitchen"];
const FOOTER_TYPES = furnitureTypes.filter((type) => !MENU_ONLY.includes(type.id));

export function Footer() {
  const { t, language } = useLanguage();
  const { series } = useSeries();

  return (
    <footer className="mk-footer">
      <BrandGlyph className="mk-footer__glyph" />
      <div className="mk-container">
        <div className="mk-footer__top">
          <div className="mk-footer__col">
            <h3>{t("footer.catalogSection.title")}</h3>
            <ul>
              {FOOTER_TYPES.map((type) => (
                <li key={type.id}>
                  <Link to={`/?type=${type.id}#catalogue`}>{t(`furnitureTypes.${type.id}`)}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="mk-footer__col">
            <h3>{t("mh.rooms.short")}</h3>
            <ul>
              {ROOM_USE_CASES.map((room) => (
                <li key={room.id}>
                  <Link to={`/?room=${room.id}#catalogue`}>{localized(room.name, language)}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="mk-footer__col">
            <h3>{t("navigation.series")}</h3>
            <ul>
              {series
                .filter((s) => s.cover)
                .slice(0, 7)
                .map((s) => (
                  <li key={s.id}>
                    <Link to={`/series/${s.slug}`}>{s.name}</Link>
                  </li>
                ))}
              <li>
                <Link to="/series">{t("footer.catalogSection.allSeries")}</Link>
              </li>
            </ul>
          </div>

          <div className="mk-footer__col">
            <h3>{t("footer.clients.title")}</h3>
            <ul>
              <li>
                <Link to="/delivery">{t("footer.clients.delivery")}</Link>
              </li>
              <li>
                <Link to="/delivery#payment">{t("footer.clients.payment")}</Link>
              </li>
              <li>
                <Link to="/delivery#warranty">{t("footer.clients.warranty")}</Link>
              </li>
              <li>
                <Link to="/corporate">{t("footer.clients.corporate")}</Link>
              </li>
              <li>
                <Link to="/corporate#design">{t("footer.clients.design")}</Link>
              </li>
              <li>
                <Link to="/cart">{t("footer.companyInfo.cart")}</Link>
              </li>
            </ul>
          </div>

          <div className="mk-footer__col">
            <h3>{t("footer.companyInfo.title")}</h3>
            <ul>
              <li>
                <Link to="/about">{t("footer.companyInfo.aboutBrand")}</Link>
              </li>
              <li>
                <Link to="/projects">{t("footer.clients.projects")}</Link>
              </li>
              <li>
                <Link to="/delivery#showrooms">{t("footer.companyInfo.showrooms")}</Link>
              </li>
              <li>
                <Link to="/contact">{t("footer.companyInfo.contact")}</Link>
              </li>
              <li>
                <Link to="/privacy">
                  {language === "uz" ? "Maxfiylik siyosati" : language === "en" ? "Privacy Policy" : "Политика конфиденциальности"}
                </Link>
              </li>
              <li>
                <Link to="/terms">
                  {language === "uz" ? "Ommaviy oferta" : language === "en" ? "Terms & Offer" : "Публичная оферта"}
                </Link>
              </li>
            </ul>
          </div>

          <div className="mk-footer__col mk-footer__col--contacts">
            <h3>{t("mh.footer.contactUs")}</h3>
            <ul>
              <li>
                <a href={`tel:${SHOP_PHONE}`} className="mk-footer__social">
                  <span className="mk-footer__social-icon">
                    <Phone size={14} aria-hidden="true" />
                  </span>
                  <span className="mk-footer__phone">{SHOP_PHONE_LABEL}</span>
                </a>
              </li>
              <li>
                <a href={`mailto:${SHOP_EMAIL}`} className="mk-footer__social">
                  <span className="mk-footer__social-icon">
                    <Mail size={14} aria-hidden="true" />
                  </span>
                  <span>{SHOP_EMAIL}</span>
                </a>
              </li>
              <li className="mk-footer__social">
                <span className="mk-footer__social-icon">
                  <MapPin size={14} aria-hidden="true" />
                </span>
                <span>{t("footer.contacts.showroomsNote")}</span>
              </li>
            </ul>

            <div className="mk-footer__contact">
              <h3>{t("mh.footer.hours")}</h3>
              <p className="mk-footer__hours">{t("mh.hoursShort")}</p>
            </div>

            <div className="mk-footer__contact">
              <div className="mk-footer__payments" role="list" aria-label={t("home.sections.paymentTitle")}>
                {SUPPORTED_PAYMENT_METHODS.map((m) => (
                  <span key={m.id} role="listitem" className="mk-footer__pay-pill">
                    {localized(m.title, language)}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mk-footer__bottom">
          <Link to="/" aria-label="Manaku">
            <img src={manakuLogoWhite} alt="Manaku" className="mk-footer__logo" />
          </Link>
          <p>{t("footer.copyright", { year: new Date().getFullYear() })}</p>
          <div className="mk-footer__bottom-links">
            <Link to="/delivery">{t("navigation.delivery")}</Link>
            <Link to="/contact">{t("navigation.contact")}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
