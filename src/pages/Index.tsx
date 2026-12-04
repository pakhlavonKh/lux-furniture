// src/pages/Index.tsx — Showcase page (/showcase): restored classic visual cadence + factual manufacturer summary.
import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Phone } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Hero } from "@/components/home/Hero";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { Collections } from "@/components/home/Collections";
import { News } from "@/components/home/News";
import { Discounts } from "@/components/home/Discounts";
import { RecentlyViewedSection } from "@/components/catalog/RecentlyViewedSection";
import { OrderRequestForm } from "@/components/common/OrderRequestForm";
import { SEO } from "@/components/SEO";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useDiscounts, useProducts } from "@/hooks/useCatalog";
import { PRODUCTION_CAPABILITIES } from "@/data/mockFrontendData";
import { SITE_MEDIA } from "@/data/seriesMedia";
import { collectionCover, collections, localized, primaryImage } from "@/lib/catalog";
import { SHOP_PHONE, SHOP_PHONE_LABEL, SITE_URL } from "@/lib/site";
import "./home.css";

const Index = () => {
  const { t, language } = useLanguage();
  const { data } = useProducts();
  const { discounts } = useDiscounts();

  const featured = useMemo(() => {
    const products = data?.products ?? [];
    const flagged = products.filter((p) => p.isFeatured);
    const withPhotos = products.filter((p) => Boolean(primaryImage(p)));
    return (flagged.length > 0 ? flagged : withPhotos).slice(0, 8);
  }, [data]);

  const showcaseCollections = useMemo(() => {
    const used = new Set((data?.products ?? []).flatMap((p) => p.collections ?? []));
    return collections.filter((c) => collectionCover(c.slug) && (used.size === 0 || used.has(c.id))).slice(0, 6);
  }, [data]);

  return (
    <>
      <SEO
        title={t("index.seo.title")}
        description={t("index.seo.description")}
        url={`${SITE_URL}/showcase`}
      />

      <Layout>
        <Hero heroImage={SITE_MEDIA.heroHome} />
        <Discounts />
        <FeaturedProducts products={featured} discounts={discounts} />
        <News />
        <Collections collections={showcaseCollections} />

        {/* Manufacturer Production & Facts (clean architectural layout) */}
        <section className="mk-section">
          <div className="mk-container">
            <div className="sh-factory">
              <div className="sh-factory__media">
                <img src={SITE_MEDIA.factory} alt={t("home.sections.productionTitle")} loading="lazy" />
              </div>

              <div className="sh-factory__body">
                <h2 className="mk-h2">{t("home.sections.productionTitle")}</h2>
                <p className="mk-lead">{t("home.sections.productionSubtitle")}</p>

                <ul className="sh-factory__list">
                  {PRODUCTION_CAPABILITIES.map((cap) => (
                    <li key={cap.id}>
                      <Check size={16} aria-hidden="true" />
                      <div>
                        <strong>{localized(cap.title, language)}</strong>
                        <span> — {localized(cap.description, language)}</span>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="sh-factory__links">
                  <Link to="/about" className="mk-btn mk-btn--outline">
                    {t("navigation.about")}
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                  <Link to="/" className="mk-btn mk-btn--primary">
                    {t("home.ctaCatalog")}
                  </Link>
                </div>
              </div>
            </div>

            <div className="sh-summary-cols">
              <div className="sh-summary-col">
                <h3>{t("home.sections.corporateTitle")}</h3>
                <p>{t("home.sections.corporateText")}</p>
                <Link to="/corporate" className="sh-summary-col__link">
                  {t("navigation.corporate")} <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>

              <div className="sh-summary-col">
                <h3>{t("home.sections.deliveryRegionsTitle")}</h3>
                <p>{t("home.sections.deliverySubtitle")}</p>
                <Link to="/delivery" className="sh-summary-col__link">
                  {t("navigation.delivery")} <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>

              <div className="sh-summary-col">
                <h3>{t("home.sections.showroomsTitle")}</h3>
                <p>{t("footer.contacts.showroomsNote")}</p>
                <a href={`tel:${SHOP_PHONE}`} className="sh-summary-col__link">
                  <Phone size={14} aria-hidden="true" /> {SHOP_PHONE_LABEL}
                </a>
              </div>
            </div>
          </div>
        </section>

        <RecentlyViewedSection />

        <section className="mk-section mk-section--surface">
          <div className="mk-container mk-contact-grid">
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <h2 className="mk-h2">{t("home.sections.contactTitle")}</h2>
              <p className="mk-lead">{t("home.sections.contactSubtitle")}</p>
              <div>
                <a href={`tel:${SHOP_PHONE}`} className="sh-phone-big">
                  <Phone size={18} aria-hidden="true" />
                  <span>{SHOP_PHONE_LABEL}</span>
                </a>
              </div>
              <p style={{ fontSize: "0.875rem", color: "var(--mk-ink-muted)" }}>
                {t("contact.hoursWeekdays")} · {t("contact.hoursSaturday")}
              </p>
            </div>

            <div className="mk-card">
              <OrderRequestForm compact />
            </div>
          </div>
        </section>
      </Layout>
    </>
  );
};

export default Index;
