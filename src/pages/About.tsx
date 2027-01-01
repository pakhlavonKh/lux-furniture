// src/pages/About.tsx — the company and its production: photos, figures, the four workshops and the
// places it makes furniture for.
import { Link } from "react-router-dom";
import factory from "@/assets/scene/factory.webp";
import { PageHead } from "@/components/common/PageHead";
import { FactoryFacts, FactorySteps } from "@/components/home/Factory";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { useLanguage } from "@/contexts/useLanguageHook";
import { OBJECTS, WORKSHOPS } from "@/data/companyInfo";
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
      <PageHead title={t("about.title")} crumb={t("nav.production")} text={t("about.lead")} />

      <section className="factory factory--page">
        <img src={factory} alt={t("factory.photoAlt")} className="factory__cover" />
        <FactoryFacts />
        <h2 className="mk-visually-hidden">{t("factory.title")}</h2>
        <FactorySteps />
      </section>

      <div className="mk-container info">
        <section id="production" className="info__part">
          <h2 className="mk-h2 mk-h2--small">{t("about.workshopsTitle")}</h2>
          <div>
            <dl className="info__list info__list--two">
              {WORKSHOPS.map((item) => (
                <div key={item.id}>
                  <dt className="mk-h3">{localized(item.title, language)}</dt>
                  <dd>{localized(item.description, language)}</dd>
                </div>
              ))}
            </dl>
            <p className="info__text" style={{ marginTop: 28 }}>
              {t("about.workshopsText")}
            </p>
          </div>
        </section>

        <section className="info__part">
          <h2 className="mk-h2 mk-h2--small">{t("about.objectsTitle")}</h2>
          <div>
            <ul className="mk-rules info__objects">
              {OBJECTS.map((item) => (
                <li key={item.ru}>{localized(item, language)}</li>
              ))}
            </ul>
            <div className="mk-row" style={{ marginTop: 28 }}>
              <Link to={CATALOG_PATH} className="mk-btn mk-btn--primary">
                {t("cart.openCatalog")}
              </Link>
              <Link to="/corporate#project" className="mk-btn mk-btn--outline">
                {t("about.forCompanies")}
              </Link>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}
