import { PageHead } from "@/components/common/PageHead";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { useLanguage } from "@/contexts/useLanguageHook";
import { LEGAL_SECTIONS, type LegalDoc } from "@/data/legalPages";
import { pageSeo } from "@/lib/seo";
import { SHOP_EMAIL, SHOP_PHONE, SHOP_PHONE_LABEL } from "@/lib/site";
import "./info.css";

export default function Legal({ doc }: { doc: LegalDoc }) {
  const { t, language } = useLanguage();

  return (
    <Layout>
      <SEO {...pageSeo(`/${doc}`, t)} />
      <PageHead title={t(`legal.${doc}.title`)} text={t(`legal.${doc}.lead`)} />
      <div className="mk-container info">
        {LEGAL_SECTIONS[doc][language].map((section) => (
          <section key={section.h} className="info__part">
            <h2 className="mk-h3">{section.h}</h2>
            <p className="info__text">{section.p}</p>
          </section>
        ))}
        <section className="info__part">
          <h2 className="mk-h3">{t("nav.contact")}</h2>
          <p className="info__words">
            <a href={`tel:${SHOP_PHONE}`} className="mk-link">
              {SHOP_PHONE_LABEL}
            </a>
            <a href={`mailto:${SHOP_EMAIL}`} className="mk-link">
              {SHOP_EMAIL}
            </a>
          </p>
        </section>
      </div>
    </Layout>
  );
}
