// src/pages/Contact.tsx — Phone-first Contact, Confirmed Showrooms (Samarkand & Fergana) & Order Request Form.
import { Link, useSearchParams } from "react-router-dom";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { OrderRequestForm } from "@/components/common/OrderRequestForm";
import { useLanguage } from "@/contexts/useLanguageHook";
import { CONFIRMED_SHOWROOMS } from "@/data/mockFrontendData";
import { localized } from "@/lib/catalog";
import { SHOP_EMAIL, SHOP_PHONE, SHOP_PHONE_LABEL, SITE_URL } from "@/lib/site";
import "./home.css";

const Contact = () => {
  const { t, language } = useLanguage();
  const [searchParams] = useSearchParams();

  const requestedName = searchParams.get("name");
  const requestedSlug = searchParams.get("product");
  const defaultMessage = requestedName
    ? t("contact.requestMessage", {
        name: requestedName,
        url: `${window.location.origin}/product/${requestedSlug || ""}`,
      })
    : "";

  return (
    <Layout>
      <SEO
        title={t("contact.seo.title")}
        description={t("contact.seo.description")}
        url={`${SITE_URL}/contact`}
      />

      <section className="mk-page-offset mk-container">
        <nav className="pbreadcrumb" aria-label="breadcrumb">
          <Link to="/">{t("breadcrumb.catalog")}</Link>
          <span aria-hidden="true">/</span>
          <span>{t("navigation.contact")}</span>
        </nav>

        <header className="mk-section__head">
          <h1 className="mk-h1">{t("contact.title")}</h1>
          <p className="mk-lead">{t("contact.description")}</p>
        </header>

        <div className="mk-contact-grid">
          {/* Direct Phone, Confirmed Showrooms & Tashkent Office */}
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <article className="mk-card">
              <div style={{ display: "flex", gap: "0.85rem", alignItems: "flex-start" }}>
                <span className="mk-adv-card__icon">
                  <Phone size={20} aria-hidden="true" />
                </span>
                <div>
                  <h2 className="mk-h3">{t("contact.phonePriorityTitle")}</h2>
                  <p style={{ marginTop: "0.35rem" }}>
                    <a
                      href={`tel:${SHOP_PHONE}`}
                      style={{ fontSize: "1.25rem", fontWeight: 700, color: "var(--mk-primary)" }}
                    >
                      {SHOP_PHONE_LABEL}
                    </a>
                  </p>
                  <p style={{ fontSize: "0.85rem", color: "var(--mk-ink-muted)", marginTop: "0.35rem" }}>
                    {t("contact.phonePriorityNote")}
                  </p>
                </div>
              </div>
            </article>

            <article className="mk-card">
              <h2 className="mk-h3" style={{ display: "flex", alignItems: "center", gap: "0.45rem", marginBottom: "0.85rem" }}>
                <MapPin size={18} style={{ color: "var(--mk-primary)" }} aria-hidden="true" />
                {t("contact.showroomsTitle")}
              </h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                {CONFIRMED_SHOWROOMS.map((sr) => (
                  <div key={sr.id} className="mk-pay-card">
                    <h4>{localized(sr.city, language)}</h4>
                    <p>{localized(sr.address, language)}</p>
                    <p style={{ marginTop: "0.25rem" }}>{localized(sr.hours, language)}</p>
                  </div>
                ))}
              </div>
            </article>

            <article className="mk-card" style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <h2 className="mk-h3">{t("contact.productionOfficeTitle")}</h2>
              <p style={{ fontSize: "0.875rem", color: "var(--mk-ink-muted)" }}>
                {t("contact.mainOfficeAddress")}
              </p>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.875rem" }}>
                <Mail size={16} style={{ color: "var(--mk-primary)" }} aria-hidden="true" />
                <a href={`mailto:${SHOP_EMAIL}`} style={{ fontWeight: 600 }}>
                  {SHOP_EMAIL}
                </a>
              </div>
              <div style={{ display: "flex", alignItems: "flex-start", gap: "0.5rem", fontSize: "0.84rem", color: "var(--mk-ink-muted)" }}>
                <Clock size={16} style={{ color: "var(--mk-primary)", marginTop: 2, flexShrink: 0 }} aria-hidden="true" />
                <div>
                  <p>{t("contact.hoursWeekdays")}</p>
                  <p>{t("contact.hoursSaturday")}</p>
                  <p>{t("contact.hoursSunday")}</p>
                </div>
              </div>
            </article>
          </div>

          {/* Order / Inquiry Form */}
          <div className="mk-card">
            <h2 className="mk-h2" style={{ marginBottom: "1rem" }}>
              {t("contact.formTitle")}
            </h2>
            <OrderRequestForm
              defaultSubject={requestedName ? "product-inquiry" : "product-inquiry"}
              defaultMessage={defaultMessage}
              contextSummary={requestedName || undefined}
            />
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Contact;
