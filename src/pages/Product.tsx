// src/pages/Product.tsx — redesigned manufacturer product detail page.
import { useEffect, useMemo, useState, type ReactNode } from "react";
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
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { Layout } from "@/components/layout/Layout";
import { NoIndex, SEO } from "@/components/SEO";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useDiscounts, useProduct, useProducts } from "@/hooks/useCatalog";
import { useSeries } from "@/hooks/useSeries";
import { ProductImage } from "@/components/catalog/ProductImage";
import { ProductCard } from "@/components/catalog/ProductCard";
import { RecentlyViewedSection } from "@/components/catalog/RecentlyViewedSection";
import { CatalogError } from "@/components/catalog/CatalogStates";
import { OrderRequestModal } from "@/components/common/OrderRequestModal";
import { QuantityInput } from "@/components/common/QuantityInput";
import {
  PRIMARY_LAMINATE_SWATCHES,
  getAssortmentConfig,
  getAssortmentGroupForProduct,
  getSeriesProfile,
} from "@/data/catalogueConfig";
import { PRODUCT_REFERENCE_QA, SAMPLE_PRODUCT_REVIEWS } from "@/data/mockFrontendData";
import { productMaterial, productSize, productSummary } from "@/lib/productSummary";
import { productSeo } from "@/lib/seo";
import { SHOP_PHONE, SHOP_PHONE_LABEL } from "@/lib/site";
import { resolveMediaUrl, type ProductData } from "@/lib/api";
import {
  activeVariants,
  applyDiscount,
  assemblyPriceOf,
  availabilityLabelKey,
  discountFor,
  isInStock,
  isOrderableId,
  localized,
  productArticleSku,
  productGallery,
  productName,
  productSeries,
  stockLeft,
  variantLabel,
  variantPrice,
} from "@/lib/catalog";
import { addToCart, MAX_QUANTITY } from "@/lib/cart";
import {
  cleanSelection,
  colorLabel,
  customSizeLabel,
  millimetres,
  type ColorMode,
} from "@/lib/productConfig";
import { recordProductView } from "@/lib/recentlyViewed";
import { formatPrice } from "@/lib/format";
import { typeOfSubcategory } from "@/data/furnitureTypes";
import { cn } from "@/lib/utils";
import "@/components/catalog/catalog.css";
import "./product-page.css";

function Gallery({
  product,
  name,
  seriesName,
  variantPhoto,
}: {
  product: ProductData;
  name: string;
  seriesName: string;
  /** Photo of the selected variant, if the shop uploaded one: it comes first. */
  variantPhoto?: string;
}) {
  const { t } = useLanguage();
  const { urls, isFallback } = useMemo(() => productGallery(product), [product]);
  const images = variantPhoto ? [variantPhoto, ...urls.filter((url) => url !== variantPhoto)] : urls;
  const [index, setIndex] = useState(0);
  const current = images[index] || images[0];

  return (
    <div className={cn("pgallery", images.length > 1 && "pgallery--thumbs")}>
      <div className="pgallery__main">
        <ProductImage
          src={current}
          alt={t("product.photoAlt", { name, index: index + 1 })}
          label={seriesName || name}
          priority
          icon={typeOfSubcategory(product.subcategory)?.id}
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

      {isFallback && images.length > 0 && <p className="pgallery__note">{t("mh.product.demoPhoto")}</p>}
    </div>
  );
}

function SpecRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="pspecs__row">
      <dt>{label}</dt>
      <dd>{children}</dd>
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
  const { seriesBySlug } = useSeries();
  const seriesMeta = seriesBySlug(seriesId);
  const seriesName = seriesMeta?.name ?? "";
  const seriesProfile = getSeriesProfile(seriesId);
  const assortment = getAssortmentConfig(getAssortmentGroupForProduct(product));
  const productType = typeOfSubcategory(product.subcategory);
  const productTypeName = productType ? t(`furnitureTypes.${productType.id}`) : "";

  const variants = activeVariants(product);
  const [selectedSku, setSelectedSku] = useState(variants[0]?.sku);
  const [quantity, setQuantity] = useState(1);
  const selected = variants.find((v) => v.sku === selectedSku) || variants[0];
  const displaySku = productArticleSku(product, selected);
  const soldOut = product.availability === "in_stock" && !isInStock(product, selected);
  const maxQuantity = Math.max(1, Math.min(MAX_QUANTITY, stockLeft(product, selected)));
  const assemblyPrice = assemblyPriceOf(product);

  // Colour & configuration state
  const [colorMode, setColorMode] = useState<ColorMode>("single");
  const [primarySwatchId, setPrimarySwatchId] = useState(PRIMARY_LAMINATE_SWATCHES[1].id);
  const [secondarySwatchId, setSecondarySwatchId] = useState(PRIMARY_LAMINATE_SWATCHES[3].id);
  const [customColorNote, setCustomColorNote] = useState("");
  const [customDimsEnabled, setCustomDimsEnabled] = useState(false);
  const [customWidth, setCustomWidth] = useState("");
  const [customDepth, setCustomDepth] = useState("");
  const [customHeight, setCustomHeight] = useState("");
  const [customConfigNote, setCustomConfigNote] = useState("");
  const [withAssembly, setWithAssembly] = useState(false);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [qaTab, setQaTab] = useState<"qa" | "reviews">("qa");

  useEffect(() => {
    recordProductView(product);
  }, [product]);

  const price = variantPrice(product, selected);
  const onRequest = price <= 0;
  const discount = onRequest ? undefined : discountFor(product._id, discounts);
  const finalPrice = applyDiscount(price, discount?.percentage);
  const canOrder =
    !onRequest && !offline && !soldOut && isOrderableId(product._id) && Boolean(selected);

  /** Everything chosen on this page: goes to the cart and with the order. */
  const selection = cleanSelection({
    colorMode,
    primary: primarySwatchId,
    secondary: secondarySwatchId,
    customColor: customColorNote,
    ...(customDimsEnabled && {
      width: customWidth,
      depth: customDepth,
      height: customHeight,
      note: customConfigNote,
    }),
  });
  const colorSummary = colorLabel(selection, language);
  const customDimensionsSummary = [customSizeLabel(selection, language), selection?.note]
    .filter(Boolean)
    .join(" · ");

  const fullRequestSummary = [
    `${name}${seriesName ? ` (${seriesName})` : ""}`,
    `${t("product.skuLabel")}: ${displaySku}`,
    selected ? variantLabel(selected) : "",
    colorSummary,
    customDimensionsSummary,
  ]
    .filter(Boolean)
    .join(" · ");

  const materialText = productMaterial(product, selected, language);
  const sizeText = productSize(product, selected, t);
  const warrantyMonths = product.warrantyMonths || seriesProfile?.warrantyMonths || 36;
  const summary = productSummary(product, selected, seriesName, t, language);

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

  const putInCart = (): boolean => {
    if (!selected || !product._id) return false;
    addToCart(
      {
        productId: product._id,
        slug: product.slug,
        name,
        nameI18n: product.name,
        price,
        image: product.images?.[0]?.url || "",
        variantSku: selected.sku,
        size: selected.size,
        material: selected.material,
        selection,
        assembly: withAssembly && Boolean(product.assemblyAvailable),
      },
      Math.min(quantity, maxQuantity)
    );
    setQuantity(1);
    return true;
  };

  const handleAdd = () => {
    if (!putInCart()) return;
    toast.success(t("product.addedToCart"), {
      description: name,
      className: "toast-basket-primary",
      action: { label: t("product.goToCart"), onClick: () => navigate("/cart") },
    });
  };

  // Two clicks: "Buy now" here, "Place order" on the checkout page (no sign-in needed).
  const handleBuyNow = () => {
    if (putInCart()) navigate("/checkout");
  };

  return (
    <>
      <SEO {...productSeo(product, seriesName, t, language)} />

      {/* 1. Breadcrumb navigation */}
      <nav className="pbreadcrumb" aria-label="breadcrumb">
        <Link to="/">{t("breadcrumb.catalog")}</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/?group=${assortment.id}#catalogue`}>{localized(assortment.shortName, language)}</Link>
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
        <Gallery
          key={`${product.slug}:${selected?.image?.url ?? ""}`}
          product={product}
          name={name}
          seriesName={seriesName}
          variantPhoto={resolveMediaUrl(selected?.image?.url) || undefined}
        />

        <div className="pinfo">
          {/* Series (like the brand link on MANN HOME) and product type */}
          <div className="pinfo__top-meta">
            {seriesMeta && (
              <Link to={`/series/${seriesMeta.slug}`} className="pinfo__series">
                {seriesName}
              </Link>
            )}
            <Link
              to={productType ? `/?type=${productType.id}#catalogue` : `/?group=${assortment.id}#catalogue`}
              className="pinfo__meta-link"
            >
              {productTypeName || localized(assortment.shortName, language)}
            </Link>
          </div>

          {/* Product name and article number */}
          <h1 className="pinfo__title">{name}</h1>
          <p className="pinfo__sku">
            {t("mh.product.article")}: {displaySku}
          </p>

          {/* 11. Price */}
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
              </>
            )}
            {(!onRequest || product.availability === "in_stock") && (
              <span className="pinfo__vat">
                {[
                  !onRequest ? t("product.vatIncluded") : "",
                  product.availability === "in_stock" ? t(availabilityLabelKey(product, selected)) : "",
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            )}
          </div>

          {/* 9. Variant, Colour & Custom Configuration Selector */}
          {variants.length > 0 && (
            <fieldset className="poptions">
              <legend className="poptions__label">{t("product.options")}</legend>
              <div className="poptions__list">
                {variants.map((v) => {
                  const vPrice = applyDiscount(variantPrice(product, v), discount?.percentage);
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
          <div className="pconfig">
            <span className="poptions__label pconfig__heading">
              <Palette size={15} aria-hidden="true" />
              {t("product.colorSectionTitle")}
            </span>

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
                <div className="pconfig__group">
                  <p className="pconfig__caption">{t("product.primarySwatchesLabel")}</p>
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
                  <div className="pconfig__group">
                    <p className="pconfig__caption">{t("product.secondarySwatchLabel")}</p>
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

                <p className="pconfig__caption">{t("product.customColorHint")}</p>
              </>
            ) : (
              <div className="mk-field">
                <p className="pconfig__caption">{t("product.customColorHint")}</p>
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
              <div className="pcustom-panel">
                <div className="pcustom-grid">
                  <div className="mk-field">
                    <label htmlFor="custom-w">{t("product.customWidth")}</label>
                    <input
                      id="custom-w"
                      type="text"
                      inputMode="numeric"
                      className="mk-input"
                      value={customWidth}
                      onChange={(e) => setCustomWidth(millimetres(e.target.value))}
                      placeholder="1800"
                    />
                  </div>
                  <div className="mk-field">
                    <label htmlFor="custom-d">{t("product.customDepth")}</label>
                    <input
                      id="custom-d"
                      type="text"
                      inputMode="numeric"
                      className="mk-input"
                      value={customDepth}
                      onChange={(e) => setCustomDepth(millimetres(e.target.value))}
                      placeholder="900"
                    />
                  </div>
                  <div className="mk-field">
                    <label htmlFor="custom-h">{t("product.customHeight")}</label>
                    <input
                      id="custom-h"
                      type="text"
                      inputMode="numeric"
                      className="mk-input"
                      value={customHeight}
                      onChange={(e) => setCustomHeight(millimetres(e.target.value))}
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
              <p className="pconfig-notice">{t("product.customImpactNotice")}</p>
            )}

            {product.assemblyAvailable && canOrder && (
              <label className="pcustom-check">
                <input
                  type="checkbox"
                  checked={withAssembly}
                  onChange={(e) => setWithAssembly(e.target.checked)}
                />
                <span>
                  {t("product.assemblyOption")}
                  {assemblyPrice > 0 ? `: +${formatPrice(assemblyPrice, language)}` : ""}
                </span>
              </label>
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
                      onClick={() => setQuantity((q) => Math.max(1, Math.min(q, maxQuantity) - 1))}
                      aria-label={t("cart.decrease")}
                      disabled={quantity <= 1}
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <QuantityInput
                      value={Math.min(quantity, maxQuantity)}
                      max={maxQuantity}
                      label={t("product.quantity")}
                      onChange={setQuantity}
                    />
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(maxQuantity, q + 1))}
                      aria-label={t("cart.increase")}
                      disabled={quantity >= maxQuantity}
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <button type="button" className="mk-btn mk-btn--primary pbuy__add" onClick={handleAdd}>
                    <ShoppingBag size={17} aria-hidden="true" />
                    {t("product.addToCart")}
                  </button>
                  <button type="button" className="mk-btn pbuy__now" onClick={handleBuyNow}>
                    <Zap size={17} aria-hidden="true" />
                    {t("product.buyNow")}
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
                  {onRequest
                    ? t("product.requestPriceNote")
                    : soldOut
                      ? t("product.outOfStockNote")
                      : t("product.orderOffline")}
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

          {/* Warranty */}
          <div className="pwarranty">
            <ShieldCheck size={17} aria-hidden="true" />
            <p>
              <strong>{t("product.warrantyTitle")}:</strong>{" "}
              <span>{t("product.warrantyText", { months: warrantyMonths })}</span>
            </p>
          </div>

          {/* Description, specifications and series configurations as MANN HOME-style accordions */}
          <div className="paccordions">
            <details className="paccordion" open>
              <summary className="paccordion__head">{t("mh.product.description")}</summary>
              <div className="paccordion__body">
                <p className="pinfo__short-desc">{summary}</p>
              </div>
            </details>

            <details className="paccordion" open>
              <summary className="paccordion__head">{t("mh.product.specs")}</summary>
              <dl className="pspecs paccordion__body">
                <SpecRow label={t("product.skuLabel")}>{displaySku}</SpecRow>
                <SpecRow label={t("product.categoryLabel")}>{localized(assortment.name, language)}</SpecRow>
                {seriesName && seriesMeta && (
                  <SpecRow label={t("product.seriesLabel")}>
                    <Link to={`/series/${seriesMeta.slug}`} className="pspecs__link">
                      {seriesName}
                    </Link>
                  </SpecRow>
                )}
                {sizeText && <SpecRow label={t("product.dimensionsLabel")}>{sizeText}</SpecRow>}
                {materialText && <SpecRow label={t("product.materialLabel")}>{materialText}</SpecRow>}
                <SpecRow label={t("product.edgeBandingLabel")}>{t("product.edgeBandingValue")}</SpecRow>
                <SpecRow label={t("product.availabilityLabel")}>{t(availabilityLabelKey(product, selected))}</SpecRow>
                {Number(product.productionTimeDays) > 0 && (
                  <SpecRow label={t("product.productionTimeLabel")}>
                    {t("product.productionTimeValue", { days: Number(product.productionTimeDays) })}
                  </SpecRow>
                )}
                {Number(product.weight) > 0 && (
                  <SpecRow label={t("product.weightLabel")}>
                    {t("product.weightValue", { kg: Number(product.weight) })}
                  </SpecRow>
                )}
                <SpecRow label={t("product.selectedConfigSummary")}>
                  {colorSummary}
                  {customDimensionsSummary ? ` · ${customDimensionsSummary}` : ""}
                </SpecRow>
              </dl>
            </details>

            {seriesProfile && (
              <details className="paccordion">
                <summary className="paccordion__head">
                  {seriesName
                    ? `${seriesName} — ${t("seriesPage.configurations")}`
                    : t("seriesPage.configurations")}
                </summary>
                <ul className="pseries-notes paccordion__body">
                  {seriesProfile.configurations.map((cfg, i) => (
                    <li key={i}>{localized(cfg, language)}</li>
                  ))}
                </ul>
              </details>
            )}
          </div>
        </div>
      </div>

      {/* 14. Reviews and Questions */}
      <section className="previews">
        <div className="previews__head">
          <h2 className="psection__title">{t("product.reviewsTitle")}</h2>
          <button
            type="button"
            className="mk-btn mk-btn--outline"
            onClick={() => setQuoteOpen(true)}
          >
            <MessageSquare size={15} aria-hidden="true" />
            {t("product.askQuestionBtn")}
          </button>
        </div>

        <div className="previews__tabs">
          <button
            type="button"
            className={cn("previews__tab", qaTab === "qa" && "is-active")}
            onClick={() => setQaTab("qa")}
          >
            {t("product.qaTab")} ({PRODUCT_REFERENCE_QA.length})
          </button>
          <button
            type="button"
            className={cn("previews__tab", qaTab === "reviews" && "is-active")}
            onClick={() => setQaTab("reviews")}
          >
            {t("product.reviewsTab")} ({SAMPLE_PRODUCT_REVIEWS.length})
          </button>
        </div>

        <p className="previews__notice">{t("product.sampleNotice")}</p>

        {qaTab === "qa" ? (
          <div className="pqa-list">
            {PRODUCT_REFERENCE_QA.map((item) => (
              <article key={item.id} className="pqa-item">
                <span className="pqa-item__topic">{localized(item.topic, language)}</span>
                <h3 className="pqa-item__q">{localized(item.question, language)}</h3>
                <p className="pqa-item__a">{localized(item.answer, language)}</p>
              </article>
            ))}
          </div>
        ) : (
          <div className="previews__grid">
            {SAMPLE_PRODUCT_REVIEWS.map((review) => (
              <article key={review.id} className="preview-card">
                <div className="preview-card__head">
                  <strong>{review.author}</strong>
                  <span className="preview-card__rating">
                    <Star size={14} fill="#d99018" /> {review.rating}.0
                  </span>
                </div>
                {review.organization && (
                  <span className="preview-card__org">
                    {localized(review.organization, language)} · {review.date}
                  </span>
                )}
                <p className="preview-card__body">{localized(review.comment, language)}</p>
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
            <NoIndex />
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
