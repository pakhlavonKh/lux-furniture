// src/pages/Product.tsx — redesigned manufacturer product detail page.
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  Minus,
  Palette,
  Phone,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useDiscounts, useProduct, useProducts } from "@/hooks/useCatalog";
import { ProductImage } from "@/components/catalog/ProductImage";
import { ProductCard } from "@/components/catalog/ProductCard";
import { RecentlyViewedSection } from "@/components/catalog/RecentlyViewedSection";
import { CatalogError } from "@/components/catalog/CatalogStates";
import { OrderRequestModal } from "@/components/common/OrderRequestModal";
import {
  PRIMARY_LAMINATE_SWATCHES,
  getAssortmentConfig,
  getAssortmentGroupForProduct,
  getProductTypeForSubcategory,
  getSeriesProfile,
} from "@/data/catalogueConfig";
import { PRODUCT_REFERENCE_QA, SAMPLE_PRODUCT_REVIEWS } from "@/data/mockFrontendData";
import { SHOP_PHONE, SHOP_PHONE_LABEL, SITE_URL } from "@/lib/site";
import type { ProductData } from "@/lib/api";
import {
  activeVariants,
  applyDiscount,
  availabilityLabelKey,
  discountFor,
  getCollectionMeta,
  isOrderableId,
  localized,
  productArticleSku,
  productGallery,
  productName,
  productSeries,
  variantLabel,
  variantPrice,
} from "@/lib/catalog";
import { addToCart, MAX_QUANTITY } from "@/lib/cart";
import { recordProductView } from "@/lib/recentlyViewed";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import "@/components/catalog/catalog.css";
import "./product-page.css";

function Gallery({ product, name, seriesName }: { product: ProductData; name: string; seriesName: string }) {
  const { t } = useLanguage();
  const { urls: images } = useMemo(() => productGallery(product), [product]);
  const [index, setIndex] = useState(0);
  const current = images[index] || images[0];

  return (
    <div className="pgallery">
      <div className="pgallery__main">
        <ProductImage
          src={current}
          alt={t("product.photoAlt", { name, index: index + 1 })}
          label={seriesName || name}
          priority
        />
        {images.length > 1 && (
          <>
            <button
              type="button"
              className="pgallery__nav pgallery__nav--prev"
              onClick={() => setIndex((i) => (i - 1 + images.length) % images.length)}
              aria-label={t("product.prevPhoto")}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              className="pgallery__nav pgallery__nav--next"
              onClick={() => setIndex((i) => (i + 1) % images.length)}
              aria-label={t("product.nextPhoto")}
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="pgallery__thumbs">
          {images.map((src, i) => (
            <button
              key={`${src}-${i}`}
              type="button"
              className={cn("pgallery__thumb", i === index && "is-active")}
              onClick={() => setIndex(i)}
              aria-label={t("product.photoAlt", { name, index: i + 1 })}
            >
              <img src={src} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ProductDetails({ product, offline }: { product: ProductData; offline: boolean }) {
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const { discounts } = useDiscounts();
  const { data: catalog } = useProducts();

  const name = productName(product, language);
  const seriesId = productSeries(product);
  const seriesMeta = getCollectionMeta(seriesId);
  const seriesName = seriesMeta ? t(seriesMeta.nameKey) : "";
  const seriesProfile = getSeriesProfile(seriesId);
  const assortment = getAssortmentConfig(getAssortmentGroupForProduct(product));
  const productType = getProductTypeForSubcategory(product.subcategory);

  const variants = activeVariants(product);
  const [selectedSku, setSelectedSku] = useState(variants[0]?.sku);
  const [quantity, setQuantity] = useState(1);
  const selected = variants.find((v) => v.sku === selectedSku) || variants[0];
  const displaySku = productArticleSku(product, selected);

  // Colour & configuration state
  const [colorMode, setColorMode] = useState<"single" | "combined" | "custom">("single");
  const [primarySwatchId, setPrimarySwatchId] = useState(PRIMARY_LAMINATE_SWATCHES[1].id);
  const [secondarySwatchId, setSecondarySwatchId] = useState(PRIMARY_LAMINATE_SWATCHES[3].id);
  const [customColorNote, setCustomColorNote] = useState("");
  const [customDimsEnabled, setCustomDimsEnabled] = useState(false);
  const [customWidth, setCustomWidth] = useState("");
  const [customDepth, setCustomDepth] = useState("");
  const [customHeight, setCustomHeight] = useState("");
  const [customConfigNote, setCustomConfigNote] = useState("");
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [qaTab, setQaTab] = useState<"qa" | "reviews">("qa");

  useEffect(() => {
    recordProductView(product);
  }, [product]);

  const price = variantPrice(product, selected);
  const onRequest = price <= 0;
  const discount = onRequest ? undefined : discountFor(product._id, discounts);
  const finalPrice = applyDiscount(price, discount?.percentage);
  const canOrder = !onRequest && !offline && isOrderableId(product._id) && Boolean(selected);

  const primarySwatch =
    PRIMARY_LAMINATE_SWATCHES.find((s) => s.id === primarySwatchId) || PRIMARY_LAMINATE_SWATCHES[0];
  const secondarySwatch =
    PRIMARY_LAMINATE_SWATCHES.find((s) => s.id === secondarySwatchId) || PRIMARY_LAMINATE_SWATCHES[3];

  const colorSummary = useMemo(() => {
    if (colorMode === "custom") {
      return customColorNote.trim()
        ? `${t("product.customColorOption")}: ${customColorNote.trim()}`
        : t("product.customColorOption");
    }
    const first = `${localized(primarySwatch.name, language)} (${primarySwatch.code})`;
    if (colorMode === "combined") {
      const second = `${localized(secondarySwatch.name, language)} (${secondarySwatch.code})`;
      return `${t("product.colorModeCombined")}: ${first} + ${second}`;
    }
    return first;
  }, [colorMode, customColorNote, primarySwatch, secondarySwatch, language, t]);

  const customDimensionsSummary = useMemo(() => {
    if (!customDimsEnabled) return "";
    const dims = [customWidth, customDepth, customHeight].filter(Boolean).join(" × ");
    return [dims ? `${dims} mm` : "", customConfigNote.trim()].filter(Boolean).join(" · ");
  }, [customDimsEnabled, customWidth, customDepth, customHeight, customConfigNote]);

  const fullRequestSummary = [
    `${name}${seriesName ? ` (${seriesName})` : ""}`,
    `${t("product.skuLabel")}: ${displaySku}`,
    selected ? variantLabel(selected) : "",
    colorSummary,
    customDimensionsSummary,
  ]
    .filter(Boolean)
    .join(" · ");

  // Factual concise description (always informative even when backend description is empty)
  const rawDescription = localized(product.description, language);
  const materialText =
    selected?.material ||
    (seriesProfile ? localized(seriesProfile.materials, language) : "");
  const sizeText = selected?.size
    ? `${selected.size.replace(/\*/g, " × ")} мм`
    : product.dimensions?.width
      ? `${product.dimensions.width} × ${product.dimensions.depth || "—"} × ${product.dimensions.height || "—"}`
      : "";
  const warrantyMonths = product.warrantyMonths || seriesProfile?.warrantyMonths || 36;

  const conciseSummary = useMemo(() => {
    if (rawDescription) return rawDescription;
    const parts = [
      `${name}${seriesName ? ` (${t("common.series")} ${seriesName})` : ""}`,
      productType ? localized(productType.name, language) : localized(assortment.name, language),
      materialText ? `${t("product.materialLabel")}: ${materialText}` : "",
      sizeText ? `${t("product.dimensionsLabel")}: ${sizeText}` : "",
      seriesProfile ? `${t("seriesPage.configurations")}: ${seriesProfile.configurations.map((c) => localized(c, language)).join(", ")}` : "",
    ].filter(Boolean);
    return parts.join(". ") + ".";
  }, [rawDescription, name, seriesName, t, productType, language, assortment, materialText, sizeText, seriesProfile]);

  const related = useMemo(() => {
    const all = catalog?.products || [];
    const sameSeries = all.filter(
      (p) => p.slug !== product.slug && seriesId && (p.collections || []).includes(seriesId)
    );
    if (sameSeries.length >= 2) return sameSeries.slice(0, 4);
    const sameAssortment = all.filter(
      (p) => p.slug !== product.slug && getAssortmentGroupForProduct(p) === assortment.id
    );
    return [...sameSeries, ...sameAssortment.filter((p) => !sameSeries.includes(p))].slice(0, 4);
  }, [catalog, product.slug, seriesId, assortment.id]);

  const handleAdd = () => {
    if (!selected || !product._id) return;
    addToCart(
      {
        productId: product._id,
        slug: product.slug,
        name,
        nameI18n: product.name,
        price,
        image: product.images?.[0]?.url || "",
        variantSku: selected.sku,
        size: customDimensionsSummary ? `${selected.size || ""} (${customDimensionsSummary})` : selected.size,
        color: colorSummary,
        material: selected.material,
      },
      quantity
    );
    setQuantity(1);
    toast.success(t("product.addedToCart"), {
      description: name,
      className: "toast-basket-primary",
      action: { label: t("product.goToCart"), onClick: () => navigate("/cart") },
    });
  };

  return (
    <>
      <SEO
        title={`${name}${seriesName ? ` — ${seriesName}` : ""} | Manaku`}
        description={conciseSummary}
        url={`${SITE_URL}/product/${product.slug}`}
      />

      {/* 1. Breadcrumb navigation */}
      <nav className="pbreadcrumb" aria-label="breadcrumb">
        <Link to="/">{t("breadcrumb.catalog")}</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/?group=${assortment.id}`}>{localized(assortment.shortName, language)}</Link>
        {seriesMeta && (
          <>
            <span aria-hidden="true">/</span>
            <Link to={`/series/${seriesMeta.slug}`}>{seriesName}</Link>
          </>
        )}
        <span aria-hidden="true">/</span>
        <span>{name}</span>
      </nav>

      <div className="pdetail">
        {/* 6. Image gallery */}
        <Gallery key={product.slug} product={product} name={name} seriesName={seriesName} />

        <div className="pinfo">
          {/* 2. Product category, 3. Furniture series, 5. Article number */}
          <div className="pinfo__top-meta">
            <Link to={`/?group=${assortment.id}`} className="mk-badge mk-badge--neutral">
              {localized(assortment.shortName, language)}
            </Link>
            {seriesMeta && (
              <Link to={`/series/${seriesMeta.slug}`} className="pinfo__series">
                {t("common.series")} {seriesName}
              </Link>
            )}
            <span className="pinfo__sku">
              {t("product.skuLabel")}: {displaySku}
            </span>
          </div>

          {/* 4. Product name */}
          <h1 className="pinfo__title">{name}</h1>

          {/* 7. Short product description */}
          <p className="pinfo__short-desc">{conciseSummary}</p>

          {/* 11. Price */}
          <div className="pinfo__price-box">
            <div className="pinfo__price">
              {onRequest ? (
                <span className="pinfo__price-request">{t("common.priceOnRequest")}</span>
              ) : (
                <>
                  <span className={cn("pinfo__price-value", discount && "is-sale")}>
                    {formatPrice(finalPrice, language)}
                  </span>
                  {discount && (
                    <>
                      <s className="pinfo__price-old">{formatPrice(price, language)}</s>
                      <span className="pinfo__badge">−{discount.percentage}%</span>
                    </>
                  )}
                  <span className="pinfo__vat">{t("product.vatIncluded")}</span>
                </>
              )}
            </div>
          </div>

          {/* 9. Variant, Colour & Custom Configuration Selector */}
          {variants.length > 0 && (
            <fieldset className="poptions">
              <legend className="poptions__label">{t("product.options")}</legend>
              <div className="poptions__list">
                {variants.map((v) => {
                  const vPrice = variantPrice(product, v);
                  return (
                    <label key={v.sku} className={cn("poption", v.sku === selected?.sku && "is-selected")}>
                      <input
                        type="radio"
                        name="variant"
                        value={v.sku}
                        checked={v.sku === selected?.sku}
                        onChange={() => setSelectedSku(v.sku)}
                      />
                      <span className="poption__text">{variantLabel(v) || name}</span>
                      {vPrice > 0 && variants.length > 1 && (
                        <span className="poption__price">{formatPrice(vPrice, language)}</span>
                      )}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          )}

          {/* Colour & Custom Dimension Configurator */}
          <div className="pconfig-box">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
              <span className="poptions__label" style={{ marginBottom: 0, display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                <Palette size={15} aria-hidden="true" />
                {t("product.colorSectionTitle")}
              </span>
            </div>

            <div className="pconfig-modes" role="group" aria-label={t("product.colorSectionTitle")}>
              <button
                type="button"
                className={cn("pconfig-mode-btn", colorMode === "single" && "is-active")}
                onClick={() => setColorMode("single")}
              >
                {t("product.colorModeSingle")}
              </button>
              <button
                type="button"
                className={cn("pconfig-mode-btn", colorMode === "combined" && "is-active")}
                onClick={() => setColorMode("combined")}
              >
                {t("product.colorModeCombined")}
              </button>
              <button
                type="button"
                className={cn("pconfig-mode-btn", colorMode === "custom" && "is-active")}
                onClick={() => setColorMode("custom")}
              >
                {t("product.customColorOption")}
              </button>
            </div>

            {colorMode !== "custom" ? (
              <>
                <div>
                  <p style={{ fontSize: "0.78rem", color: "var(--mk-ink-muted)", marginBottom: "0.45rem" }}>
                    {t("product.primarySwatchesLabel")}
                  </p>
                  <div className="pswatches">
                    {PRIMARY_LAMINATE_SWATCHES.map((swatch) => (
                      <button
                        key={swatch.id}
                        type="button"
                        className={cn("pswatch", primarySwatchId === swatch.id && "is-active")}
                        onClick={() => setPrimarySwatchId(swatch.id)}
                      >
                        <span className="pswatch__chip" style={{ backgroundColor: swatch.hex }} />
                        <span>{localized(swatch.name, language)}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {colorMode === "combined" && (
                  <div>
                    <p style={{ fontSize: "0.78rem", color: "var(--mk-ink-muted)", marginBottom: "0.45rem" }}>
                      {t("product.secondarySwatchLabel")}
                    </p>
                    <div className="pswatches">
                      {PRIMARY_LAMINATE_SWATCHES.map((swatch) => (
                        <button
                          key={swatch.id}
                          type="button"
                          className={cn("pswatch", secondarySwatchId === swatch.id && "is-active")}
                          onClick={() => setSecondarySwatchId(swatch.id)}
                        >
                          <span className="pswatch__chip" style={{ backgroundColor: swatch.hex }} />
                          <span>{localized(swatch.name, language)}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <p style={{ fontSize: "0.78rem", color: "var(--mk-ink-muted)" }}>
                  {t("product.customColorHint")}
                </p>
              </>
            ) : (
              <div className="mk-field">
                <p style={{ fontSize: "0.8rem", color: "var(--mk-ink-muted)" }}>
                  {t("product.customColorHint")}
                </p>
                <input
                  type="text"
                  className="mk-input"
                  value={customColorNote}
                  onChange={(e) => setCustomColorNote(e.target.value)}
                  placeholder={t("product.customColorInputPlaceholder")}
                />
              </div>
            )}

            <label className="pcustom-check">
              <input
                type="checkbox"
                checked={customDimsEnabled}
                onChange={(e) => setCustomDimsEnabled(e.target.checked)}
              />
              <span>{t("product.customDimensionsToggle")}</span>
            </label>

            {customDimsEnabled && (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                <div className="pcustom-grid">
                  <div className="mk-field">
                    <label htmlFor="custom-w">{t("product.customWidth")}</label>
                    <input
                      id="custom-w"
                      type="text"
                      className="mk-input"
                      value={customWidth}
                      onChange={(e) => setCustomWidth(e.target.value)}
                      placeholder="1800"
                    />
                  </div>
                  <div className="mk-field">
                    <label htmlFor="custom-d">{t("product.customDepth")}</label>
                    <input
                      id="custom-d"
                      type="text"
                      className="mk-input"
                      value={customDepth}
                      onChange={(e) => setCustomDepth(e.target.value)}
                      placeholder="900"
                    />
                  </div>
                  <div className="mk-field">
                    <label htmlFor="custom-h">{t("product.customHeight")}</label>
                    <input
                      id="custom-h"
                      type="text"
                      className="mk-input"
                      value={customHeight}
                      onChange={(e) => setCustomHeight(e.target.value)}
                      placeholder="750"
                    />
                  </div>
                </div>
                <div className="mk-field">
                  <label htmlFor="custom-note">{t("product.customNoteLabel")}</label>
                  <input
                    id="custom-note"
                    type="text"
                    className="mk-input"
                    value={customConfigNote}
                    onChange={(e) => setCustomConfigNote(e.target.value)}
                    placeholder={t("product.customNotePlaceholder")}
                  />
                </div>
              </div>
            )}

            {(colorMode === "custom" || customDimsEnabled) && (
              <div className="mk-alert mk-alert--warning" style={{ padding: "0.65rem 0.85rem", fontSize: "0.8rem" }}>
                {t("product.customImpactNotice")}
              </div>
            )}
          </div>

          {/* 12. Contact / Order Action */}
          <div className="pactions">
            {canOrder ? (
              <>
                <div className="pbuy">
                  <div className="pqty" role="group" aria-label={t("product.quantity")}>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label={t("cart.decrease")}
                      disabled={quantity <= 1}
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span aria-live="polite">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(MAX_QUANTITY, q + 1))}
                      aria-label={t("cart.increase")}
                      disabled={quantity >= MAX_QUANTITY}
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <button type="button" className="mk-btn mk-btn--primary pbuy__add" onClick={handleAdd}>
                    <ShoppingBag size={17} aria-hidden="true" />
                    {t("product.addToCart")}
                  </button>
                </div>

                <div className="prequest__actions">
                  <button
                    type="button"
                    className="mk-btn mk-btn--outline"
                    onClick={() => setQuoteOpen(true)}
                  >
                    {t("product.orderRequestBtn")}
                  </button>
                  <a href={`tel:${SHOP_PHONE}`} className="mk-btn mk-btn--subtle">
                    <Phone size={16} aria-hidden="true" />
                    {SHOP_PHONE_LABEL}
                  </a>
                </div>
              </>
            ) : (
              <div className="prequest">
                <p className="prequest__note">
                  {onRequest ? t("product.requestPriceNote") : t("product.orderOffline")}
                </p>
                <div className="prequest__actions">
                  <button
                    type="button"
                    className="mk-btn mk-btn--primary"
                    onClick={() => setQuoteOpen(true)}
                  >
                    {t("product.orderRequestBtn")}
                  </button>
                  <a href={`tel:${SHOP_PHONE}`} className="mk-btn mk-btn--white">
                    <Phone size={16} aria-hidden="true" />
                    {SHOP_PHONE_LABEL}
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* 10. Warranty information */}
          <div className="pwarranty">
            <ShieldCheck size={20} style={{ color: "var(--mk-primary)", flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>{t("product.warrantyTitle")}:</strong>{" "}
              <span>{t("product.warrantyText", { months: warrantyMonths })}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 8. Main characteristics & configuration summary */}
      <div className="pdetails-grid">
        <section className="mk-card">
          <h2 className="mk-h3" style={{ marginBottom: "0.75rem" }}>
            {t("product.characteristics")}
          </h2>
          <table className="pspecs-table">
            <tbody>
              <tr>
                <th>{t("product.skuLabel")}</th>
                <td style={{ fontFamily: "monospace" }}>{displaySku}</td>
              </tr>
              <tr>
                <th>{t("product.categoryLabel")}</th>
                <td>{localized(assortment.name, language)}</td>
              </tr>
              {seriesName && (
                <tr>
                  <th>{t("product.seriesLabel")}</th>
                  <td>
                    <Link to={`/series/${seriesMeta?.slug}`} style={{ color: "var(--mk-primary)" }}>
                      {seriesName}
                    </Link>
                  </td>
                </tr>
              )}
              {sizeText && (
                <tr>
                  <th>{t("product.dimensionsLabel")}</th>
                  <td>{sizeText}</td>
                </tr>
              )}
              {materialText && (
                <tr>
                  <th>{t("product.materialLabel")}</th>
                  <td>{materialText}</td>
                </tr>
              )}
              <tr>
                <th>{t("product.edgeBandingLabel")}</th>
                <td>{t("product.edgeBandingValue")}</td>
              </tr>
              <tr>
                <th>{t("product.availabilityLabel")}</th>
                <td>{t(availabilityLabelKey(product.availability))}</td>
              </tr>
              <tr>
                <th>{t("product.selectedConfigSummary")}</th>
                <td>
                  {colorSummary}
                  {customDimensionsSummary ? ` · ${customDimensionsSummary}` : ""}
                </td>
              </tr>
            </tbody>
          </table>
        </section>

        <section className="mk-card">
          <h2 className="mk-h3" style={{ marginBottom: "0.75rem" }}>
            {t("product.description")}
          </h2>
          <p className="pinfo__short-desc" style={{ marginBottom: "1rem" }}>
            {conciseSummary}
          </p>
          {seriesProfile && (
            <ul style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              {seriesProfile.configurations.map((cfg, i) => (
                <li key={i} className="mk-badge mk-badge--neutral" style={{ alignSelf: "flex-start" }}>
                  {localized(cfg, language)}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* 14. Reviews and Questions */}
      <section className="previews mk-card">
        <div className="mk-section__head mk-section__head--row" style={{ marginBottom: "1rem" }}>
          <div>
            <h2 className="mk-h3">{t("product.reviewsTitle")}</h2>
          </div>
          <button
            type="button"
            className="mk-btn mk-btn--outline"
            onClick={() => setQuoteOpen(true)}
          >
            <MessageSquare size={15} aria-hidden="true" />
            {t("product.askQuestionBtn")}
          </button>
        </div>

        <div className="mk-alert mk-alert--info" style={{ marginBottom: "1rem", fontSize: "0.8125rem" }}>
          {t("product.sampleNotice")}
        </div>

        <div className="previews__tabs">
          <button
            type="button"
            className={cn("chip", qaTab === "qa" && "chip--active")}
            onClick={() => setQaTab("qa")}
          >
            {t("product.qaTab")} ({PRODUCT_REFERENCE_QA.length})
          </button>
          <button
            type="button"
            className={cn("chip", qaTab === "reviews" && "chip--active")}
            onClick={() => setQaTab("reviews")}
          >
            {t("product.reviewsTab")} ({SAMPLE_PRODUCT_REVIEWS.length})
          </button>
        </div>

        {qaTab === "qa" ? (
          <div className="pqa-list">
            {PRODUCT_REFERENCE_QA.map((item) => (
              <article key={item.id} className="pqa-item">
                <span className="mk-badge mk-badge--teal" style={{ marginBottom: "0.45rem" }}>
                  {localized(item.topic, language)}
                </span>
                <h3 className="pqa-item__q">{localized(item.question, language)}</h3>
                <p className="pqa-item__a">{localized(item.answer, language)}</p>
              </article>
            ))}
          </div>
        ) : (
          <div className="mk-grid mk-grid--2">
            {SAMPLE_PRODUCT_REVIEWS.map((review) => (
              <article key={review.id} className="preview-card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
                  <strong>{review.author}</strong>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "0.2rem", color: "#d99018", fontWeight: 700 }}>
                    <Star size={14} fill="#d99018" /> {review.rating}.0
                  </span>
                </div>
                {review.organization && (
                  <span style={{ fontSize: "0.78rem", color: "var(--mk-ink-muted)" }}>
                    {localized(review.organization, language)} · {review.date}
                  </span>
                )}
                <p style={{ fontSize: "0.875rem", lineHeight: 1.55, color: "var(--mk-ink)" }}>
                  {localized(review.comment, language)}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* 13. Related products */}
      {related.length > 0 && (
        <section className="prelated">
          <h2 className="prelated__title">
            {seriesName ? `${t("product.relatedTitle")}: ${seriesName}` : t("product.relatedTitle")}
          </h2>
          <div className="pgrid pgrid--wide">
            {related.map((p) => (
              <ProductCard key={p._id || p.slug} product={p} discounts={discounts} />
            ))}
          </div>
        </section>
      )}

      <OrderRequestModal
        isOpen={quoteOpen}
        onClose={() => setQuoteOpen(false)}
        contextSummary={fullRequestSummary}
        defaultMessage={t("contact.requestMessage", {
          name: fullRequestSummary,
          url: `${window.location.origin}/product/${product.slug}`,
        })}
      />
    </>
  );
}

const Product = () => {
  const { slug } = useParams();
  const { t } = useLanguage();
  const { data, isLoading, isError, refetch } = useProduct(slug);

  return (
    <Layout>
      <section className="product-page mk-container">
        {isLoading ? (
          <div className="pdetail" aria-busy="true">
            <div className="pgallery__main skeleton" />
            <div className="pinfo">
              <div className="skeleton skeleton--line" style={{ width: "30%" }} />
              <div className="skeleton skeleton--line" style={{ width: "80%", height: "2rem" }} />
              <div className="skeleton skeleton--line" style={{ width: "50%" }} />
            </div>
          </div>
        ) : isError ? (
          <CatalogError onRetry={() => refetch()} />
        ) : !data?.product ? (
          <div className="cstate">
            <h1 className="pinfo__title">{t("product.notFound")}</h1>
            <p className="cstate__text">{t("product.notFoundText")}</p>
            <Link to="/" className="mk-btn mk-btn--outline">
              {t("product.backToCatalog")}
            </Link>
          </div>
        ) : (
          <ProductDetails key={data.product.slug} product={data.product} offline={data.source === "static"} />
        )}
      </section>

      {data?.product && <RecentlyViewedSection excludeSlug={data.product.slug} />}
    </Layout>
  );
};

export default Product;
