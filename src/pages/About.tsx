// src/pages/About.tsx — the company and its production: photos of the workshops, figures, equipment.
import { Link } from "react-router-dom";
import factory from "@/assets/scene/factory.webp";
import { PageHead } from "@/components/common/PageHead";
import { FactoryFacts, FactorySteps } from "@/components/home/Factory";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { useLanguage } from "@/contexts/useLanguageHook";
import { PRODUCTION_CAPABILITIES } from "@/data/companyInfo";
import { localized } from "@/lib/catalog";
import { CATALOG_PATH } from "@/lib/catalogUrl";
import { pageSeo } from "@/lib/seo";
import "./home.css";
import "./info.css";

export default function About() {
  const { t, language } = useLanguage();

  return (
    <Layout>
      <SEO {...pageSeo("/about", t)} />
      <PageHead title={t("about.title")} crumb={t("nav.production")} text={t("about.paragraph2")} />

      <section className="factory factory--page">
        <img src={factory} alt={t("factory.photoAlt")} className="factory__cover" />
        <FactoryFacts />
        <h2 className="mk-visually-hidden">{t("factory.title")}</h2>
        <FactorySteps />
      </section>

      <div className="mk-container info">
        <section id="production" className="info__part">
          <h2 className="mk-h2 mk-h2--small">{t("about.manufacturingTitle")}</h2>
          <dl className="info__list info__list--two">
            {PRODUCTION_CAPABILITIES.map((item) => (
              <div key={item.id}>
                <dt className="mk-h3">{localized(item.title, language)}</dt>
                <dd>{localized(item.description, language)}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="info__part">
          <h2 className="mk-h2 mk-h2--small">{t("about.heading")}</h2>
          <div>
            <p className="info__text">{t("about.paragraph1")}</p>
            <p className="info__text">{t("about.paragraph3")}</p>
            <div className="mk-row" style={{ marginTop: 28 }}>
              <Link to={CATALOG_PATH} className="mk-btn mk-btn--primary">
                {t("cart.openCatalog")}
              </Link>
              <Link to="/contact" className="mk-btn mk-btn--outline">
                {t("nav.contact")}
              </Link>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}
