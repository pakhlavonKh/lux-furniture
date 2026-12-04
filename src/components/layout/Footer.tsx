// src/components/layout/Footer.tsx
import { Link } from "react-router-dom";
import { Mail, MapPin, Phone } from "lucide-react";
import { useLanguage } from "@/contexts/useLanguageHook";
import { SHOP_EMAIL, SHOP_PHONE, SHOP_PHONE_LABEL } from "@/lib/site";
import { SUPPORTED_PAYMENT_METHODS } from "@/data/mockFrontendData";
import { localized } from "@/lib/catalog";
import manakuLogoReversed from "@/assets/manaku_logo_white.png";

export function Footer() {
  const { t, language } = useLanguage();

  return (
    <footer className="mk-footer">
      <div className="mk-container">
        <div className="mk-footer__top">
          <div className="mk-footer__brand">
            <Link to="/" aria-label="Manaku">
              <img src={manakuLogoReversed} alt="Manaku" className="mk-footer__logo" />
            </Link>
            <p className="mk-footer__desc">{t("footer.description")}</p>
            <div className="mk-footer__payments" aria-label={t("home.sections.paymentTitle")}>
              {SUPPORTED_PAYMENT_METHODS.map((m) => (
                <span key={m.id} className="mk-footer__pay-pill">
                  {localized(m.title, language)}
                </span>
              ))}
            </div>
          </div>

          <div className="mk-footer__col">
            <h4>{t("footer.catalogSection.title")}</h4>
            <ul>
              <li>
                <Link to="/category/management-office">{t("footer.catalogSection.management")}</Link>
              </li>
              <li>
                <Link to="/category/staff-office">{t("footer.catalogSection.staff")}</Link>
              </li>
              <li>
                <Link to="/category/conference-reception">{t("footer.catalogSection.conference")}</Link>
              </li>
              <li>
                <Link to="/category/accessories-storage">{t("footer.catalogSection.storage")}</Link>
              </li>
              <li>
                <Link to="/category/home-living">{t("footer.catalogSection.home")}</Link>
              </li>
              <li>
                <Link to="/series">{t("footer.catalogSection.allSeries")}</Link>
              </li>
            </ul>
          </div>

          <div className="mk-footer__col">
            <h4>{t("footer.clients.title")}</h4>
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
                <Link to="/projects">{t("footer.clients.projects")}</Link>
              </li>
              <li>
                <Link to="/corporate">{t("footer.clients.corporate")}</Link>
              </li>
              <li>
                <Link to="/corporate#design">{t("footer.clients.design")}</Link>
              </li>
            </ul>
          </div>

          <div className="mk-footer__col">
            <h4>{t("footer.companyInfo.title")}</h4>
            <ul>
              <li>
                <Link to="/showcase">{t("navigation.showcase")}</Link>
              </li>
              <li>
                <Link to="/about">{t("footer.companyInfo.aboutBrand")}</Link>
              </li>
              <li>
                <Link to="/delivery#showrooms">{t("footer.companyInfo.showrooms")}</Link>
              </li>
              <li>
                <Link to="/contact">{t("footer.companyInfo.contact")}</Link>
              </li>
              <li>
                <Link to="/cart">{t("footer.companyInfo.cart")}</Link>
              </li>
            </ul>
          </div>

          <div className="mk-footer__col">
            <h4>{t("footer.contacts.title")}</h4>
            <ul>
              <li>
                <a href={`tel:${SHOP_PHONE}`} className="mk-footer__phone">
                  <Phone size={15} aria-hidden="true" />
                  <span>{SHOP_PHONE_LABEL}</span>
                </a>
              </li>
              <li>
                <a href={`mailto:${SHOP_EMAIL}`} style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                  <Mail size={14} aria-hidden="true" />
                  <span>{SHOP_EMAIL}</span>
                </a>
              </li>
              <li style={{ display: "flex", gap: "0.4rem", alignItems: "flex-start" }}>
                <MapPin size={14} style={{ flexShrink: 0, marginTop: 3 }} aria-hidden="true" />
                <span>{t("footer.contacts.showroomsNote")}</span>
              </li>
              <li>
                <span style={{ opacity: 0.78 }}>
                  {t("footer.contacts.hqLabel")} {t("contact.mainOfficeAddress")}
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mk-footer__bottom">
          <p>{t("footer.copyright", { year: new Date().getFullYear() })}</p>
          <div className="mk-footer__bottom-links">
            <Link to="/delivery">{t("navigation.delivery")}</Link>
            <Link to="/corporate">{t("navigation.corporate")}</Link>
            <Link to="/contact">{t("navigation.contact")}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
