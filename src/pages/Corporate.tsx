// src/pages/Corporate.tsx — Corporate Customers, Tenders, Public Procurement & Design Projects.
import { Link } from "react-router-dom";
import { Building2, Check, FileText, Landmark } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { OrderRequestForm } from "@/components/common/OrderRequestForm";
import { useLanguage } from "@/contexts/useLanguageHook";
import { SITE_MEDIA } from "@/data/seriesMedia";
import { SITE_URL } from "@/lib/site";
import "./home.css";

export default function Corporate() {
  const { t } = useLanguage();

  return (
    <Layout>
      <SEO
        title={t("corporatePage.seoTitle")}
        description={t("corporatePage.seoDesc")}
        url={`${SITE_URL}/corporate`}
      />

      <section className="mk-page-offset mk-container">
        <nav className="pbreadcrumb" aria-label="breadcrumb">
          <Link to="/">{t("breadcrumb.catalog")}</Link>
          <span aria-hidden="true">/</span>
          <span>{t("navigation.corporate")}</span>
        </nav>

        <header className="mk-section__head">
          <h1 className="mk-h1">{t("corporatePage.title")}</h1>
          <p className="mk-lead">{t("corporatePage.subtitle")}</p>
        </header>

        {/* Corporate Cooperation Formats */}
        <section style={{ marginBottom: "3rem" }}>
          <h2 className="mk-h2" style={{ marginBottom: "1.25rem" }}>
            {t("corporatePage.b2bTitle")}
          </h2>

          <div className="mk-grid mk-grid--3">
            <article className="mk-adv-card">
              <span className="mk-adv-card__icon">
                <Building2 size={20} aria-hidden="true" />
              </span>
              <h3>{t("corporatePage.directTitle")}</h3>
              <p>{t("corporatePage.directDesc")}</p>
            </article>

            <article className="mk-adv-card">
              <span className="mk-adv-card__icon">
                <FileText size={20} aria-hidden="true" />
              </span>
              <h3>{t("corporatePage.tendersTitle")}</h3>
              <p>{t("corporatePage.tendersDesc")}</p>
            </article>

            <article className="mk-adv-card">
              <span className="mk-adv-card__icon">
                <Landmark size={20} aria-hidden="true" />
              </span>
              <h3>{t("corporatePage.procurementTitle")}</h3>
              <p>{t("corporatePage.procurementDesc")}</p>
            </article>
          </div>
        </section>

        {/* Design Projects */}
        <section id="design" className="mk-feature-panel mk-feature-panel--accent" style={{ marginBottom: "3rem" }}>
          <div className="mk-contact-grid" style={{ alignItems: "center" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
              <h2 className="mk-h2">{t("corporatePage.designSectionTitle")}</h2>
              <p className="mk-lead" style={{ fontSize: "0.95rem" }}>
                {t("home.sections.designText")}
              </p>

              <ul className="mk-bullet-list">
                <li>
                  <Check size={16} style={{ color: "var(--mk-primary)", flexShrink: 0, marginTop: 3 }} />
                  <span>{t("corporatePage.designStep1")}</span>
                </li>
                <li>
                  <Check size={16} style={{ color: "var(--mk-primary)", flexShrink: 0, marginTop: 3 }} />
                  <span>{t("corporatePage.designStep2")}</span>
                </li>
                <li>
                  <Check size={16} style={{ color: "var(--mk-primary)", flexShrink: 0, marginTop: 3 }} />
                  <span>{t("corporatePage.designStep3")}</span>
                </li>
              </ul>

              <div className="mk-alert mk-alert--warning" style={{ fontSize: "0.84rem" }}>
                {t("corporatePage.designDisclaimer")}
              </div>
            </div>

            <div className="mk-production-photo" style={{ borderColor: "var(--mk-border)" }}>
              <img src={SITE_MEDIA.artVisionScene} alt={t("corporatePage.designSectionTitle")} loading="lazy" />
            </div>
          </div>
        </section>

        {/* Corporate Consultation Form */}
        <section className="mk-card">
          <h2 className="mk-h2" style={{ marginBottom: "1rem" }}>
            {t("corporatePage.formTitle")}
          </h2>
          <OrderRequestForm defaultSubject="design-consultation" />
        </section>
      </section>
    </Layout>
  );
}
