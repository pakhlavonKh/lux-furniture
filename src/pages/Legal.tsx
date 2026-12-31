import { Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { useLanguage } from "@/contexts/useLanguageHook";
import { LEGAL_SECTIONS, type LegalDoc } from "@/data/legalPages";
import { pageSeo } from "@/lib/seo";
import { SHOP_EMAIL, SHOP_PHONE, SHOP_PHONE_LABEL } from "@/lib/site";
import "./home.css";

export default function Legal({ doc }: { doc: LegalDoc }) {
  const { t, language } = useLanguage();
  const title = t(`legal.${doc}.title`);

  return (
    <Layout>
      <SEO {...pageSeo(`/${doc}`, t)} />
      <section className="mk-page-offset mk-container">
        <nav className="pbreadcrumb" aria-label="breadcrumb">
          <Link to="/">{t("breadcrumb.catalog")}</Link>
          <span aria-hidden="true">/</span>
          <span>{title}</span>
        </nav>

        <header className="mk-section__head">
          <h1 className="mk-h1">{title}</h1>
          <p className="mk-lead">{t(`legal.${doc}.lead`)}</p>
        </header>

        <div className="mk-card" style={{ display: "grid", gap: "1.25rem", maxWidth: "52rem" }}>
          {LEGAL_SECTIONS[doc][language].map((s) => (
            <section key={s.h}>
              <h2 className="mk-h3" style={{ marginBottom: "0.4rem" }}>
                {s.h}
              </h2>
              <p style={{ color: "var(--mk-ink-muted)", lineHeight: 1.65 }}>{s.p}</p>
            </section>
          ))}
          <p style={{ fontSize: "0.85rem", color: "var(--mk-ink-muted)", paddingTop: "0.5rem", borderTop: "1px solid var(--mk-border, #e5e7eb)" }}>
            <a href={`tel:${SHOP_PHONE}`}>{SHOP_PHONE_LABEL}</a> ·{" "}
            <a href={`mailto:${SHOP_EMAIL}`}>{SHOP_EMAIL}</a>
          </p>
        </div>
      </section>
    </Layout>
  );
}
