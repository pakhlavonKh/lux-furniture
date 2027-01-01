// src/pages/Corporate.tsx — for companies: contracts, tenders, public procurement, how a project is run,
// layout projects.
import { PageHead } from "@/components/common/PageHead";
import { RequestForm } from "@/components/common/RequestForm";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { useLanguage } from "@/contexts/useLanguageHook";
import { PRINCIPLES } from "@/data/companyInfo";
import { localized } from "@/lib/catalog";
import { pageSeo } from "@/lib/seo";
import "./info.css";

const WAYS = ["direct", "tenders", "procurement"] as const;

export default function Corporate() {
  const { t, language } = useLanguage();

  return (
    <Layout>
      <SEO {...pageSeo("/corporate", t)} />
      <PageHead title={t("corporatePage.title")} crumb={t("nav.business")} text={t("corporatePage.subtitle")} />

      <div className="mk-container info">
        <section className="info__part">
          <h2 className="mk-h2 mk-h2--small">{t("corporatePage.b2bTitle")}</h2>
          <dl className="info__list">
            {WAYS.map((way) => (
              <div key={way}>
                <dt className="mk-h3">{t(`corporatePage.${way}Title`)}</dt>
                <dd>{t(`corporatePage.${way}Desc`)}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="project" className="info__part">
          <h2 className="mk-h2 mk-h2--small">{t("corporatePage.principlesTitle")}</h2>
          <div>
            <dl className="info__list info__list--two">
              {PRINCIPLES.map((item) => (
                <div key={item.id}>
                  <dt className="mk-h3">{localized(item.title, language)}</dt>
                  <dd>{localized(item.description, language)}</dd>
                </div>
              ))}
            </dl>
            <p className="info__text" style={{ marginTop: 28 }}>
              {t("corporatePage.principlesText")}
            </p>
          </div>
        </section>

        <section id="design" className="info__part">
          <h2 className="mk-h2 mk-h2--small">{t("corporatePage.designSectionTitle")}</h2>
          <div>
            <ol className="info__steps">
              <li>{t("corporatePage.designStep1")}</li>
              <li>{t("corporatePage.designStep2")}</li>
              <li>{t("corporatePage.designStep3")}</li>
            </ol>
            <p className="info__text" style={{ marginTop: 24 }}>
              {t("corporatePage.designDisclaimer")}
            </p>
          </div>
        </section>

        <section className="info__part">
          <h2 className="mk-h2 mk-h2--small">{t("home.planTitle")}</h2>
          <RequestForm
            subject="design-consultation"
            withCompany
            withFile
            message="optional"
            messageLabel={t("request.task")}
            submitLabel={t("home.sendPlan")}
          />
        </section>
      </div>
    </Layout>
  );
}
