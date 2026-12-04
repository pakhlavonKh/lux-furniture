// src/pages/CollectionDetail.tsx — dedicated furniture series page with type navigation,
// collapsible sections, price list view, specs, configurations, and related series.
import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ChevronDown, Grid, List, Phone } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useDiscounts, useProducts } from "@/hooks/useCatalog";
import { ProductCard } from "@/components/catalog/ProductCard";
import { ProductImage } from "@/components/catalog/ProductImage";
import { CatalogEmpty, CatalogError, ProductGridSkeleton } from "@/components/catalog/CatalogStates";
import { OrderRequestModal } from "@/components/common/OrderRequestModal";
import {
  PRODUCT_TYPE_GROUPS,
  getAssortmentConfig,
  getProductTypeForSubcategory,
  getSeriesProfile,
} from "@/data/catalogueConfig";
import {
  applyDiscount,
  availabilityLabelKey,
  collectionCover,
  collectionGallery,
  collections,
  discountFor,
  getCollectionMeta,
  localized,
  priceRange,
  productArticleSku,
  productName,
} from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { SHOP_PHONE, SHOP_PHONE_LABEL, SITE_URL } from "@/lib/site";
import { cn } from "@/lib/utils";
import "@/components/catalog/catalog.css";
import "./collections-page.css";

function CollapsibleSection({
  id,
  title,
  defaultOpen = true,
  children,
}: {
  id: string;
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const { t } = useLanguage();

  return (
    <section id={id} className="mk-collapsible">
      <button
        type="button"
        className="mk-collapsible__trigger"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
      >
        <span>{title}</span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem", fontSize: "0.8rem", color: "var(--mk-primary)" }}>
          {open ? t("seriesPage.collapse") : t("seriesPage.expand")}
          <ChevronDown size={18} className="mk-collapsible__chevron" aria-hidden="true" />
        </span>
      </button>
      <div className={cn("mk-collapsible__panel", open && "is-open")} aria-hidden={!open}>
        <div className="mk-collapsible__panel-inner">
          <div className="mk-collapsible__body">{children}</div>
        </div>
      </div>
    </section>
  );
}

const CollectionDetail = () => {
  const { slug } = useParams();
  const { t, language } = useLanguage();
  const { data, isLoading, isError, refetch } = useProducts();
  const { discounts } = useDiscounts();

  const [selectedType, setSelectedType] = useState<string>("");
  const [displayMode, setDisplayMode] = useState<"cards" | "table">("cards");
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [quoteOpen, setQuoteOpen] = useState(false);

  const collection = getCollectionMeta(slug);
  const products = useMemo(
    () => (data?.products ?? []).filter((p) => collection && (p.collections || []).includes(collection.id)),
    [data, collection]
  );

  const productTypesInSeries = useMemo(() => {
    return PRODUCT_TYPE_GROUPS.map((pt) => {
      const matched = products.filter((p) => pt.subcategoryIds.includes(p.subcategory || ""));
      return { ...pt, count: matched.length };
    }).filter((pt) => pt.count > 0);
  }, [products]);

  const filteredProducts = useMemo(() => {
    if (!selectedType) return products;
    const typeCfg = PRODUCT_TYPE_GROUPS.find((pt) => pt.id === selectedType);
    if (!typeCfg) return products;
    return products.filter((p) => typeCfg.subcategoryIds.includes(p.subcategory || ""));
  }, [products, selectedType]);

  if (!collection) {
    return (
      <Layout>
        <section className="collections-page mk-container">
          <div className="cstate">
            <h1 className="collections-page__title">{t("collections.notFound")}</h1>
            <Link to="/series" className="mk-btn mk-btn--outline">
              {t("collections.backToCollections")}
            </Link>
          </div>
        </section>
      </Layout>
    );
  }

  const name = t(collection.nameKey);
  const profile = getSeriesProfile(collection.slug);
  const assortment = profile ? getAssortmentConfig(profile.assortmentId) : undefined;
  const rawDescription = t(collection.descriptionKey);
  const intro =
    rawDescription && rawDescription !== collection.descriptionKey
      ? rawDescription
      : profile
        ? localized(profile.intro, language)
        : "";
  const gallery = collectionGallery(collection.slug);
  const activeHeroImage = gallery[galleryIndex] || collectionCover(collection.slug);

  const relatedSeries = (profile?.relatedSlugs || [])
    .map((relSlug) => collections.find((c) => c.slug === relSlug))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  return (
    <Layout>
      <SEO
        title={`${name} — ${profile ? localized(profile.categoryLabel, language) : t("common.series")} | Manaku`}
        description={intro || name}
        url={`${SITE_URL}/series/${collection.slug}`}
      />

      <section className="collections-page mk-container">
        <nav className="pbreadcrumb" aria-label="breadcrumb">
          <Link to="/">{t("breadcrumb.catalog")}</Link>
          {assortment && (
            <>
              <span aria-hidden="true">/</span>
              <Link to={`/?group=${assortment.id}`}>{localized(assortment.shortName, language)}</Link>
            </>
          )}
          <span aria-hidden="true">/</span>
          <span>{name}</span>
        </nav>

        {/* Series Hero Overview */}
        <header id="overview" className="cdetail-hero">
          <div className="cdetail-hero__gallery">
            <div className="cdetail-hero__image-wrap">
              {activeHeroImage ? (
                <img src={activeHeroImage} alt={name} className="cdetail-hero__image" />
              ) : (
                <ProductImage alt={name} label={name} className="cdetail-hero__image" />
              )}
            </div>
            {gallery.length > 1 && (
              <div className="cdetail-hero__thumbs">
                {gallery.map((src, idx) => (
                  <button
                    key={`${src}-${idx}`}
                    type="button"
                    className={cn("cdetail-hero__thumb", idx === galleryIndex && "is-active")}
                    onClick={() => setGalleryIndex(idx)}
                    aria-label={`${name} ${idx + 1}`}
                  >
                    <img src={src} alt="" loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="cdetail-hero__text">
            <h1 className="collections-page__title">
              {name}
              {profile ? ` — ${localized(profile.categoryLabel, language)}` : ""}
            </h1>
            {intro && <p className="collections-page__text" style={{ marginTop: 0 }}>{intro}</p>}

            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
              {!isLoading && (
                <span className="mk-badge mk-badge--teal">
                  {t("collections.productsCount", { count: products.length })}
                </span>
              )}
              {profile && (
                <span className="mk-badge mk-badge--neutral">
                  {t("seriesPage.warrantyValue", { months: profile.warrantyMonths })}
                </span>
              )}
            </div>

            <div className="cdetail-hero__actions">
              <a href="#products" className="mk-btn mk-btn--primary">
                {t("seriesPage.jumpToProducts")}
              </a>
              <button
                type="button"
                className="mk-btn mk-btn--outline"
                onClick={() => setQuoteOpen(true)}
              >
                {t("seriesPage.requestSeriesQuote")}
              </button>
              <a href={`tel:${SHOP_PHONE}`} className="mk-btn mk-btn--subtle">
                <Phone size={15} aria-hidden="true" />
                {SHOP_PHONE_LABEL}
              </a>
            </div>
          </div>
        </header>

        {/* Sticky Sub-navigation */}
        <nav className="series-subnav" aria-label={name}>
          <a href="#overview">{t("seriesPage.overview")}</a>
          <a href="#types">{t("seriesPage.productTypes")}</a>
          <a href="#products">{t("seriesPage.modelsAndPrices")}</a>
          <a href="#specs">{t("seriesPage.specifications")}</a>
          <a href="#configurations">{t("seriesPage.configurations")}</a>
          {relatedSeries.length > 0 && <a href="#related">{t("seriesPage.relatedSeries")}</a>}
        </nav>

        <div className="series-sections">
          {/* Product Types Direct Selector */}
          {productTypesInSeries.length > 0 && (
            <section id="types" className="mk-card">
              <h2 className="mk-h3" style={{ marginBottom: "0.85rem" }}>
                {t("seriesPage.productTypes")}
              </h2>
              <div className="chips" style={{ margin: 0, padding: 0 }}>
                <button
                  type="button"
                  className={cn("chip", !selectedType && "chip--active")}
                  onClick={() => setSelectedType("")}
                >
                  {t("seriesPage.allTypesInSeries", { count: products.length })}
                </button>
                {productTypesInSeries.map((pt) => (
                  <button
                    key={pt.id}
                    type="button"
                    className={cn("chip", selectedType === pt.id && "chip--active")}
                    onClick={() => {
                      setSelectedType(pt.id);
                      document.getElementById("products")?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                  >
                    {localized(pt.name, language)} ({pt.count})
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Product List & Price List (Collapsible) */}
          <CollapsibleSection id="products" title={t("seriesPage.modelsAndPrices")} defaultOpen>
            <div className="series-toolbar">
              <span className="catalog-page__count">
                {t("collections.productsCount", { count: filteredProducts.length })}
              </span>

              <div className="catalog-view-switch" role="group" aria-label={t("seriesPage.modelsAndPrices")}>
                <button
                  type="button"
                  className={cn("catalog-view-btn", displayMode === "cards" && "is-active")}
                  onClick={() => setDisplayMode("cards")}
                >
                  <Grid size={15} aria-hidden="true" />
                  {t("seriesPage.viewCards")}
                </button>
                <button
                  type="button"
                  className={cn("catalog-view-btn", displayMode === "table" && "is-active")}
                  onClick={() => setDisplayMode("table")}
                >
                  <List size={15} aria-hidden="true" />
                  {t("seriesPage.viewTable")}
                </button>
              </div>
            </div>

            {isLoading ? (
              <ProductGridSkeleton />
            ) : isError ? (
              <CatalogError onRetry={() => refetch()} />
            ) : filteredProducts.length === 0 ? (
              <CatalogEmpty>
                <button type="button" className="mk-btn mk-btn--outline" onClick={() => setSelectedType("")}>
                  {t("catalog.clearFilters")}
                </button>
              </CatalogEmpty>
            ) : displayMode === "cards" ? (
              <div className="pgrid pgrid--wide">
                {filteredProducts.map((p, i) => (
                  <ProductCard key={p._id || p.slug} product={p} discounts={discounts} priority={i < 4} />
                ))}
              </div>
            ) : (
              <div className="series-table-wrap">
                <table className="series-table">
                  <thead>
                    <tr>
                      <th>{t("seriesPage.tableModel")}</th>
                      <th>{t("seriesPage.tableType")}</th>
                      <th>{t("seriesPage.tableSku")}</th>
                      <th>{t("seriesPage.tableSize")}</th>
                      <th>{t("seriesPage.tableMaterial")}</th>
                      <th>{t("seriesPage.tableAvailability")}</th>
                      <th>{t("seriesPage.tablePrice")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((p) => {
                      const { min, max } = priceRange(p);
                      const discount = min > 0 ? discountFor(p._id, discounts) : undefined;
                      const finalPrice = applyDiscount(min, discount?.percentage);
                      const typeCfg = getProductTypeForSubcategory(p.subcategory);
                      const firstVariant = p.variants?.[0];
                      const sizesList = Array.from(
                        new Set((p.variants || []).map((v) => v.size?.replace(/\*/g, "×")).filter(Boolean))
                      );
                      const materialsList = Array.from(
                        new Set((p.variants || []).map((v) => v.material).filter(Boolean))
                      );

                      return (
                        <tr key={p._id || p.slug}>
                          <td>
                            <Link to={`/product/${p.slug}`} className="series-table__link">
                              {productName(p, language)}
                            </Link>
                          </td>
                          <td>{typeCfg ? localized(typeCfg.name, language) : "—"}</td>
                          <td style={{ fontFamily: "monospace", fontSize: "0.78rem" }}>
                            {productArticleSku(p, firstVariant)}
                          </td>
                          <td>{sizesList.length > 0 ? sizesList.slice(0, 2).join(", ") : "—"}</td>
                          <td>{materialsList.length > 0 ? materialsList.join(" / ") : "—"}</td>
                          <td>{t(availabilityLabelKey(p.availability))}</td>
                          <td style={{ fontWeight: 700, whiteSpace: "nowrap" }}>
                            {min <= 0 ? (
                              <span style={{ color: "var(--mk-primary)", fontWeight: 600 }}>
                                {t("common.priceOnRequest")}
                              </span>
                            ) : (
                              <>
                                <span>
                                  {max > min
                                    ? t("common.priceFrom", { price: formatPrice(finalPrice, language) })
                                    : formatPrice(finalPrice, language)}
                                </span>
                                {discount && (
                                  <s style={{ marginLeft: "0.4rem", color: "var(--mk-ink-muted)", fontWeight: 400 }}>
                                    {formatPrice(min, language)}
                                  </s>
                                )}
                              </>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CollapsibleSection>

          {/* Main Specifications */}
          {profile && (
            <CollapsibleSection id="specs" title={t("seriesPage.specifications")} defaultOpen>
              <div className="series-specs-grid">
                <div className="series-spec-box">
                  <p className="series-spec-box__label">{t("seriesPage.materialsLabel")}</p>
                  <p className="series-spec-box__value">{localized(profile.materials, language)}</p>
                </div>
                <div className="series-spec-box">
                  <p className="series-spec-box__label">{t("seriesPage.edgeLabel")}</p>
                  <p className="series-spec-box__value">{localized(profile.edgeBanding, language)}</p>
                </div>
                <div className="series-spec-box">
                  <p className="series-spec-box__label">{t("seriesPage.warrantyLabel")}</p>
                  <p className="series-spec-box__value">
                    {t("seriesPage.warrantyValue", { months: profile.warrantyMonths })}
                  </p>
                </div>
                <div className="series-spec-box">
                  <p className="series-spec-box__label">{t("product.colorSectionTitle")}</p>
                  <p className="series-spec-box__value">{t("seriesPage.customNote")}</p>
                </div>
              </div>
            </CollapsibleSection>
          )}

          {/* Available Configurations */}
          {profile && (
            <CollapsibleSection id="configurations" title={t("seriesPage.configurations")} defaultOpen>
              <div className="mk-grid mk-grid--3">
                {profile.configurations.map((cfg, idx) => (
                  <div key={idx} className="series-spec-box">
                    <span className="mk-badge mk-badge--teal" style={{ marginBottom: "0.45rem" }}>
                      #{idx + 1}
                    </span>
                    <p className="series-spec-box__value">{localized(cfg, language)}</p>
                  </div>
                ))}
              </div>
            </CollapsibleSection>
          )}

          {/* Related Series */}
          {relatedSeries.length > 0 && (
            <CollapsibleSection id="related" title={t("seriesPage.relatedSeries")} defaultOpen>
              <div className="cgrid">
                {relatedSeries.map((rel) => {
                  const relName = t(rel.nameKey);
                  return (
                    <Link key={rel.id} to={`/series/${rel.slug}`} className="ccard">
                      <div className="ccard__media">
                        <ProductImage src={collectionCover(rel.slug)} alt={relName} label={relName} />
                      </div>
                      <div className="ccard__body">
                        <h3 className="ccard__title">{relName}</h3>
                        <span className="ccard__count">{t("catalog.openSeries")} →</span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </CollapsibleSection>
          )}
        </div>
      </section>

      <OrderRequestModal
        isOpen={quoteOpen}
        onClose={() => setQuoteOpen(false)}
        contextSummary={`${t("common.series")}: ${name}`}
        defaultMessage={t("contact.requestMessage", {
          name: `${t("common.series")} ${name}`,
          url: `${window.location.origin}/series/${collection.slug}`,
        })}
      />
    </Layout>
  );
};

export default CollectionDetail;
