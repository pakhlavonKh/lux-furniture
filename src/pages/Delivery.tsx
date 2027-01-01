// src/pages/Delivery.tsx — delivery regions, ways to pay, showrooms and the guarantee.
import { Link } from "react-router-dom";
import { PageHead } from "@/components/common/PageHead";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { useLanguage } from "@/contexts/useLanguageHook";
import {
  CONFIRMED_SHOWROOMS,
  SUPPORTED_PAYMENT_METHODS,
  UZBEKISTAN_DELIVERY_REGIONS,
  WARRANTY_MONTHS,
} from "@/data/companyInfo";
import { localized } from "@/lib/catalog";
import { pageSeo } from "@/lib/seo";
import "./info.css";

export default function Delivery() {
  const { t, language } = useLanguage();

  return (
    <Layout>
      <SEO {...pageSeo("/delivery", t)} />
      <PageHead title={t("deliveryPage.title")} crumb={t("nav.delivery")} text={t("deliveryPage.subtitle")} />

      <div className="mk-container info">
        <section id="delivery" className="info__part">
          <h2 className="mk-h2 mk-h2--small">{t("deliveryPage.regionsTitle")}</h2>
          <div>
            <p className="info__text">{t("deliveryPage.regionsText")}</p>
            <ul className="info__words" style={{ marginTop: 20 }}>
              {UZBEKISTAN_DELIVERY_REGIONS.map((region) => (
                <li key={region.id}>{localized(region.name, language)}</li>
              ))}
            </ul>
          </div>
        </section>

        <section id="payment" className="info__part">
          <h2 className="mk-h2 mk-h2--small">{t("deliveryPage.paymentTitle")}</h2>
          <dl className="info__list">
            {SUPPORTED_PAYMENT_METHODS.map((method) => (
              <div key={method.id}>
                <dt className="mk-h3">{localized(method.title, language)}</dt>
                <dd>{localized(method.description, language)}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="showrooms" className="info__part">
          <h2 className="mk-h2 mk-h2--small">{t("footer.showrooms")}</h2>
          <dl className="info__list info__list--two">
            {CONFIRMED_SHOWROOMS.map((room) => (
              <div key={room.id}>
                <dt className="mk-h3">{localized(room.city, language)}</dt>
                <dd>{localized(room.address, language)}</dd>
                <dd>{localized(room.hours, language)}</dd>
                <dd>
                  <a href={`tel:${room.phone}`} className="mk-link" style={{ color: "var(--mk-ink)" }}>
                    {room.phoneLabel}
                  </a>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="warranty" className="info__part">
          <h2 className="mk-h2 mk-h2--small">{t("deliveryPage.warrantyTitle")}</h2>
          <div>
            <p className="info__text">{t("deliveryPage.warrantyDesc", { months: WARRANTY_MONTHS })}</p>
            <p style={{ marginTop: 20 }}>
              <Link to="/contact" className="mk-link">
                {t("nav.contact")}
              </Link>
            </p>
          </div>
        </section>
      </div>
    </Layout>
  );
}
