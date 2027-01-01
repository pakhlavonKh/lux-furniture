// src/pages/Corporate.tsx — for companies: everything about contracts is folded at the left, the
// request is at the right.
import { Fold } from "@/components/common/Fold";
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
      <PageHead title={t("nav.business")} text={t("corporatePage.subtitle")} />

      <div className="mk-container halves">
        <div>
          {WAYS.map((way) => (
            <Fold key={way} title={t(`corporatePage.${way}Title`)}>
              <p>{t(`corporatePage.${way}Desc`)}</p>
            </Fold>
          ))}
          <Fold id="project" title={t("corporatePage.principlesTitle")}>
            <dl className="mk-rows">
              {PRINCIPLES.map((item) => (
                <div key={item.id}>
                  <dt>{localized(item.title, language)}</dt>
                  <dd>{localized(item.description, language)}</dd>
                </div>
              ))}
            </dl>
            <p>{t("corporatePage.principlesText")}</p>
          </Fold>
          <Fold id="design" title={t("corporatePage.designSectionTitle")}>
            <ol className="numbered">
              <li>{t("corporatePage.designStep1")}</li>
              <li>{t("corporatePage.designStep2")}</li>
              <li>{t("corporatePage.designStep3")}</li>
            </ol>
            <p>{t("corporatePage.designDisclaimer")}</p>
          </Fold>
        </div>
        <section aria-labelledby="ask-title" className="halves__card">
          <h2 id="ask-title" className="mk-h2 mk-h2--small">
            {t("corporatePage.formTitle")}
          </h2>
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
