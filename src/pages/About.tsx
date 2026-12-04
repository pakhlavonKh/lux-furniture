// src/pages/About.tsx — Factual company and industrial manufacturing capabilities page.
import { Link } from "react-router-dom";
import { Factory, Phone, ShieldCheck, Wrench } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { useLanguage } from "@/contexts/useLanguageHook";
import { COMPANY_ADVANTAGES, PRODUCTION_CAPABILITIES } from "@/data/mockFrontendData";
import { SITE_MEDIA } from "@/data/seriesMedia";
import { localized } from "@/lib/catalog";
import { SHOP_PHONE, SHOP_PHONE_LABEL, SITE_URL } from "@/lib/site";
import "./home.css";

const About = () => {
  const { t, language } = useLanguage();

  const values = [
    {
      icon: Factory,
      title: t("about.artisanalTitle"),
      description: t("about.artisanalDesc"),
    },
    {
      icon: ShieldCheck,
      title: t("about.materialsTitle"),
      description: t("about.materialsDesc"),
    },
    {
      icon: Wrench,
      title: t("about.designTitle"),
      description: t("about.designDesc"),
    },
  ];

  return (
    <Layout>
      <SEO
        title={t("about.seo.title")}
        description={t("about.seo.description")}
        url={`${SITE_URL}/about`}
      />

      <section className="mk-page-offset mk-container">
        <nav className="pbreadcrumb" aria-label="breadcrumb">
          <Link to="/">{t("breadcrumb.catalog")}</Link>
          <span aria-hidden="true">/</span>
          <span>{t("navigation.about")}</span>
        </nav>

        <header className="mk-section__head">
          <h1 className="mk-h1">{t("about.title")}</h1>
          <p className="mk-lead">{t("about.paragraph1")}</p>
        </header>

        <div className="mk-production-grid" style={{ marginBottom: "3.5rem" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <h2 className="mk-h2">{t("about.heading")}</h2>
            <p className="mk-lead" style={{ fontSize: "0.95rem" }}>{t("about.paragraph2")}</p>
            <p className="mk-lead" style={{ fontSize: "0.95rem" }}>{t("about.paragraph3")}</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "0.5rem" }}>
              <Link to="/" className="mk-btn mk-btn--primary">
                {t("home.ctaCatalog")}
              </Link>
              <a href={`tel:${SHOP_PHONE}`} className="mk-btn mk-btn--outline">
                <Phone size={15} aria-hidden="true" />
                {SHOP_PHONE_LABEL}
              </a>
            </div>
          </div>

          <div className="mk-production-photo" style={{ borderColor: "var(--mk-border)" }}>
            <img src={SITE_MEDIA.factory} alt={t("about.manufacturingTitle")} />
          </div>
        </div>

        {/* Production Capabilities */}
        <section id="production" style={{ marginBottom: "3.5rem" }}>
          <div className="mk-section__head">
            <h2 className="mk-h2">{t("about.manufacturingTitle")}</h2>
          </div>

          <div className="mk-cap-list">
            {PRODUCTION_CAPABILITIES.map((cap) => (
              <article key={cap.id} className="mk-cap-item">
                <h3>{localized(cap.title, language)}</h3>
                <p>{localized(cap.description, language)}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Practical Approach */}
        <section style={{ marginBottom: "3.5rem" }}>
          <div className="mk-section__head">
            <h2 className="mk-h2">{t("about.valuesTitle")}</h2>
          </div>

          <div className="mk-grid mk-grid--3">
            {values.map((val, idx) => {
              const Icon = val.icon;
              return (
                <article key={idx} className="mk-adv-card">
                  <span className="mk-adv-card__icon">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <h3>{val.title}</h3>
                  <p>{val.description}</p>
                </article>
              );
            })}
          </div>
        </section>

        {/* Advantages */}
        <section style={{ marginBottom: "3.5rem" }}>
          <h2 className="mk-h2" style={{ marginBottom: "1.25rem" }}>
            {t("home.sections.advantagesTitle")}
          </h2>
          <div className="mk-grid mk-grid--3">
            {COMPANY_ADVANTAGES.map((adv) => (
              <article key={adv.id} className="mk-card">
                <h3 className="mk-h3" style={{ marginBottom: "0.45rem" }}>
                  {localized(adv.title, language)}
                </h3>
                <p style={{ fontSize: "0.875rem", lineHeight: 1.55, color: "var(--mk-ink-muted)" }}>
                  {localized(adv.description, language)}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Contact CTA */}
        <section className="mk-feature-panel mk-feature-panel--accent">
          <h2 className="mk-h2">{t("about.experienceTitle")}</h2>
          <p className="mk-lead" style={{ fontSize: "0.95rem" }}>{t("about.experienceDesc")}</p>
          <div>
            <Link to="/contact" className="mk-btn mk-btn--primary">
              {t("about.scheduleVisit")}
            </Link>
          </div>
        </section>
      </section>
    </Layout>
  );
};

export default About;
