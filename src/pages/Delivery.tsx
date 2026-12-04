// src/pages/Delivery.tsx — Uzbekistan regional delivery, payment methods, confirmed showrooms & warranty.
import { Link } from "react-router-dom";
import { MapPin, Phone, ShieldCheck, Truck, Wallet } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { useLanguage } from "@/contexts/useLanguageHook";
import {
  CONFIRMED_SHOWROOMS,
  SUPPORTED_PAYMENT_METHODS,
  UZBEKISTAN_DELIVERY_REGIONS,
} from "@/data/mockFrontendData";
import { localized } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";
import "./home.css";

export default function Delivery() {
  const { t, language } = useLanguage();

  return (
    <Layout>
      <SEO
        title={t("deliveryPage.seoTitle")}
        description={t("deliveryPage.seoDesc")}
        url={`${SITE_URL}/delivery`}
      />

      <section className="mk-page-offset mk-container">
        <nav className="pbreadcrumb" aria-label="breadcrumb">
          <Link to="/">{t("breadcrumb.catalog")}</Link>
          <span aria-hidden="true">/</span>
          <span>{t("navigation.delivery")}</span>
        </nav>

        <header className="mk-section__head">
          <h1 className="mk-h1">{t("deliveryPage.title")}</h1>
          <p className="mk-lead">{t("deliveryPage.subtitle")}</p>
        </header>

        <div className="mk-logistics-grid" style={{ marginBottom: "2rem" }}>
          {/* Delivery Regions */}
          <section className="mk-card">
            <h2 className="mk-h3" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <Truck size={20} style={{ color: "var(--mk-primary)" }} aria-hidden="true" />
              {t("home.sections.deliveryRegionsTitle")}
            </h2>
            <div className="mk-region-list">
              {UZBEKISTAN_DELIVERY_REGIONS.map((region) => (
                <span key={region.id} className="mk-region-pill">
                  {localized(region.name, language)}
                </span>
              ))}
            </div>
          </section>

          {/* Payment */}
          <section id="payment" className="mk-card" style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            <h2 className="mk-h3" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <Wallet size={20} style={{ color: "var(--mk-primary)" }} aria-hidden="true" />
              {t("home.sections.paymentTitle")}
            </h2>
            {SUPPORTED_PAYMENT_METHODS.map((method) => (
              <div key={method.id} className="mk-pay-card">
                <h4>{localized(method.title, language)}</h4>
                <p>{localized(method.description, language)}</p>
              </div>
            ))}
          </section>
        </div>

        {/* Confirmed Showrooms (Samarkand & Fergana ONLY) */}
        <section id="showrooms" className="mk-card" style={{ marginBottom: "2rem" }}>
          <h2 className="mk-h3" style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
            <MapPin size={20} style={{ color: "var(--mk-primary)" }} aria-hidden="true" />
            {t("home.sections.showroomsTitle")}
          </h2>
          <div className="mk-grid mk-grid--2">
            {CONFIRMED_SHOWROOMS.map((sr) => (
              <div key={sr.id} className="mk-pay-card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
                  <h3 className="mk-h3">{localized(sr.city, language)}</h3>
                  <span className="mk-badge mk-badge--teal">{localized(sr.role, language)}</span>
                </div>
                <p style={{ marginTop: "0.4rem" }}>{localized(sr.address, language)}</p>
                <p style={{ marginTop: "0.3rem" }}>{localized(sr.hours, language)}</p>
                <p style={{ marginTop: "0.5rem" }}>
                  <a
                    href={`tel:${sr.phone}`}
                    style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", fontWeight: 700, color: "var(--mk-primary)" }}
                  >
                    <Phone size={14} aria-hidden="true" />
                    {sr.phoneLabel}
                  </a>
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Warranty */}
        <section id="warranty" className="mk-feature-panel mk-feature-panel--accent">
          <h2 className="mk-h3" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <ShieldCheck size={22} style={{ color: "var(--mk-primary)" }} aria-hidden="true" />
            {t("deliveryPage.warrantyTitle")}
          </h2>
          <p className="mk-lead" style={{ fontSize: "0.95rem" }}>
            {t("deliveryPage.warrantyDesc")}
          </p>
          <div>
            <Link to="/contact" className="mk-btn mk-btn--primary">
              {t("navigation.contact")}
            </Link>
          </div>
        </section>
      </section>
    </Layout>
  );
}
