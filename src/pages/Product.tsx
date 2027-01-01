// src/pages/Product.tsx — one model: the scene at the left, everything to choose at the right, then
// construction, sizes with article numbers and the rest of the series in the same scale.
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowRight, ChevronDown, Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { CatalogError } from "@/components/catalog/CatalogStates";
import { Lineup } from "@/components/catalog/Lineup";
import { ProductPicture } from "@/components/catalog/ProductPicture";
import { RecentlyViewedSection } from "@/components/catalog/RecentlyViewedSection";
import { CustomSelect } from "@/components/common/CustomSelect";
import { QuantityInput } from "@/components/common/QuantityInput";
import { ScrollArea } from "@/components/common/ScrollArea";
import { Layout } from "@/components/layout/Layout";
import { Construction } from "@/components/product/Construction";
import { ProductStage } from "@/components/product/ProductStage";
import { DecorPicker } from "@/components/scene/DecorPicker";
import { NoIndex, SEO } from "@/components/SEO";
import { useLanguage } from "@/contexts/useLanguageHook";
import { getAssortmentGroupForProduct } from "@/data/catalogueConfig";
import { PRODUCT_REFERENCE_QA, WARRANTY_MONTHS } from "@/data/companyInfo";
import { typeOfSubcategory } from "@/data/furnitureTypes";
import { getSeriesProfile } from "@/data/seriesProfiles";
import { useDiscounts, useProduct, useProducts } from "@/hooks/useCatalog";
import { useSeries } from "@/hooks/useSeries";
import { resolveMediaUrl, type ProductData, type ProductVariantData } from "@/lib/api";
import {
  activeVariants,
  applyDiscount,
  assemblyPriceOf,
  availabilityLabelKey,
  discountFor,
  isInStock,
  isOrderableId,
  localized,
  nameWithSeries,
  productArticleSku,
  productName,
  productSeries,
  productSizes,
  stockLeft,
  uploadedPhotos,
  variantPrice,
  versionNumber,
} from "@/lib/catalog";
import { addToCart, MAX_QUANTITY } from "@/lib/cart";
import { CATALOG_PATH, catalogHref } from "@/lib/catalogUrl";
import { useDecor } from "@/lib/decor";
import { formatPrice } from "@/lib/format";
import { lineupOf } from "@/lib/lineup";
import { cleanSelection, millimetres } from "@/lib/productConfig";
import { productMaterial, productShortDescription } from "@/lib/productSummary";
import { recordProductView } from "@/lib/recentlyViewed";
import { requestItem } from "@/lib/requestItem";
import { productSeo } from "@/lib/seoModels";
import { productFactRows } from "@/lib/seriesFacts";
import { dimensionsOf, shotOf } from "@/lib/shots";
import { TELEGRAM_MANAGER } from "@/lib/site";
import "@/components/catalog/catalog.css";
import "./product-page.css";

/** More sizes than that are easier to find in a list. */
const SIZES_AS_BUTTONS = 6;
/** Types that are opened by doors; the others have drawers. */
const WITH_DOORS = ["document-cabinets", "wardrobes", "credenzas", "kitchen"];

const sizeText = (size = "") => size.replace(/\*/g, " × ");

function ProductDetails({ product, offline }: { product: ProductData; offline: boolean }) {
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const decor = useDecor();
  const { discounts } = useDiscounts();
  const { data: catalog } = useProducts();
  const { seriesBySlug } = useSeries();

  const seriesId = productSeries(product);
  const series = seriesBySlug(seriesId);
  const profile = getSeriesProfile(seriesId);
  const seriesName = series?.name ?? "";
  const name = nameWithSeries(productName(product, language), seriesName);
  const type = typeOfSubcategory(product.subcategory);

  // ---------- what is chosen ----------
  const variants = activeVariants(product);
  const [sku, setSku] = useState(variants[0]?.sku);
  const selected = variants.find((v) => v.sku === sku) ?? variants[0];
  const sizes = productSizes(product);
  const materials = [...new Set(variants.map((v) => v.material || ""))].filter(Boolean);
  /** Cabinets of one size with different fillings. */
  const versions = variants.filter((v) => v.size === selected?.size && v.material === selected?.material);
  const versionsDiffer = new Set(versions.map((v) => shotOf(product.slug, v.size, v.sku)?.id)).size > 1;
  const hasVersions = variants.some((v) => versionNumber(product, v));

  /** The same model with one property changed; the others stay if such a variant exists. */
  const pick = (wanted: Partial<ProductVariantData>) => {
    const next = { size: selected?.size, material: selected?.material, ...wanted };
    const same = variants.filter((v) => v.size === next.size && v.material === next.material);
    const exact = same[versions.findIndex((v) => v.sku === selected?.sku)] ?? same[0];
    const close = variants.find((v) =>
      wanted.size !== undefined ? v.size === wanted.size : v.material === wanted.material
    );
    setSku((exact ?? close)?.sku);
  };

  const [ownSize, setOwnSize] = useState(false);
  const [own, setOwn] = useState({ width: "", depth: "", height: "", note: "" });
  const [ownDecor, setOwnDecor] = useState(false);
  const [customColor, setCustomColor] = useState("");
  const [withAssembly, setWithAssembly] = useState(false);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => recordProductView(product), [product]);

  const size = dimensionsOf(product, selected?.size);
  const startOwnSize = () => {
    setOwnSize(true);
    setOwn((prev) =>
      prev.width || !size
        ? prev
        : { ...prev, width: String(size.width), depth: String(size.depth), height: String(size.height) }
    );
  };
  const isOwnSize =
    ownSize &&
    Boolean(
      own.note.trim() ||
        !size ||
        Number(own.width) !== size.width ||
        Number(own.depth) !== size.depth ||
        Number(own.height) !== size.height
    );

  /** Everything chosen on this page: goes into the calculation and with the order. */
  const selection = cleanSelection({
    ...(ownDecor ? { colorMode: "custom", customColor } : decor.selection),
    ...(isOwnSize && own),
  });

  // ---------- price ----------
  const price = variantPrice(product, selected);
  const onRequest = price <= 0;
  const discount = onRequest ? undefined : discountFor(product._id, discounts);
  const finalPrice = applyDiscount(price, discount?.percentage);
  const soldOut = product.availability === "in_stock" && !isInStock(product, selected);
  const canOrder = !onRequest && !offline && !soldOut && isOrderableId(product._id) && Boolean(selected);
  const maxQuantity = canOrder ? Math.max(1, Math.min(MAX_QUANTITY, stockLeft(product, selected))) : MAX_QUANTITY;
  const assemblyPrice = assemblyPriceOf(product);
  const days = Number(product.productionTimeDays);
  const term =
    isOwnSize || ownDecor
      ? t("product.termOwn")
      : product.availability === "in_stock"
        ? t(availabilityLabelKey(product, selected))
        : days > 0
          ? t("product.termDays", { days })
          : t("product.termFrom");

  const put = (): boolean => {
    if (!selected) return false;
    addToCart(
      requestItem(product, selected, language, {
        selection,
        assembly: canOrder && withAssembly && Boolean(product.assemblyAvailable),
      }),
      Math.min(quantity, maxQuantity)
    );
    setQuantity(1);
    return true;
  };
  const add = () => {
    if (!put()) return;
    toast.success(t("card.added"), {
      description: name,
      action: { label: t("card.openRequest"), onClick: () => navigate("/cart") },
    });
  };

  // ---------- around the model ----------
  const sku1 = productArticleSku(product, selected);
  const photos = useMemo(() => {
    const own = resolveMediaUrl(selected?.image?.url);
    return [...new Set([...(own ? [own] : []), ...uploadedPhotos(product)])];
  }, [product, selected]);
  const description = localized(product.description, language) || productShortDescription(product, seriesName, language);
  const warranty = product.warrantyMonths || WARRANTY_MONTHS;
  // Only what was written about this very series.
  const aboutSeries = series?.description || (profile?.about.length ? localized(profile.lead, language) : "");
  const material = productMaterial(product, selected, language);
  const neighbours = useMemo(() => {
    const all = (catalog?.products ?? []).filter((p) => p.slug !== product.slug);
    const same = all.filter((p) => seriesId && p.collections?.includes(seriesId));
    if (same.length >= 3) return lineupOf(same);
    const group = getAssortmentGroupForProduct(product);
    return lineupOf([...same, ...all.filter((p) => !same.includes(p) && getAssortmentGroupForProduct(p) === group)], 12);
  }, [catalog, product, seriesId]);

  const typeHref = type ? catalogHref({ type: type.id }) : CATALOG_PATH;
  // The catalogue gives one figure for all tables of the series made for meetings.
  const forMeetings =
    type?.id === "conference-tables" && getAssortmentGroupForProduct(product) === "conference-reception";
  const specs: [string, string][] = [
    [t("product.skuLabel"), sku1],
    [t("product.dimensionsLabel"), size ? `${size.width} × ${size.depth} × ${size.height} ${t("common.mm")}` : ""],
    [t("product.materialLabel"), material],
    ...productFactRows(profile, type?.id, Boolean(shotOf(product.slug, selected?.size, selected?.sku)?.opens), t, language),
    [t("product.loadLabel"), forMeetings ? t("product.loadValue", { kg: t("meetingTables.load.figure") }) : ""],
    [t("product.availabilityLabel"), t(availabilityLabelKey(product, selected))],
    [t("product.productionTimeLabel"), days > 0 ? t("product.productionTimeValue", { days }) : ""],
    [t("product.weightLabel"), Number(product.weight) > 0 ? t("product.weightValue", { kg: Number(product.weight) }) : ""],
    [t("product.warrantyTitle"), t("product.warrantyValue", { months: warranty })],
  ].filter(([, value]) => value) as [string, string][];

  return (
    <>
      <SEO {...productSeo(product, seriesName, t, language)} />

      <section className="mk-scene product">
        <ProductStage
          key={product.slug}
          product={product}
          name={name}
          size={selected?.size}
          sku={selected?.sku}
          own={isOwnSize ? { width: Number(own.width) || undefined, height: Number(own.height) || undefined } : undefined}
          photos={photos}
          openLabel={t(type && WITH_DOORS.includes(type.id) ? "product.viewOpenDoors" : "product.viewOpen")}
        />

        <div className="product__panel">
          <nav className="mk-crumbs mk-muted" aria-label={t("breadcrumb.label")}>
            <Link to={CATALOG_PATH}>{t("breadcrumb.catalog")}</Link>
            {type && <Link to={typeHref}>{t(`furnitureTypes.${type.id}`)}</Link>}
            {series && <Link to={`/series/${series.slug}`}>{seriesName}</Link>}
          </nav>

          <div>
            <h1 className="product__title">{name}</h1>
            {description && <p className="product__text mk-muted">{description}</p>}
            <p className="product__sku mk-muted">
              {t("product.skuLabel")} <span className="mk-num">{sku1}</span>
            </p>
          </div>

          <div>
            <p className="product__label">
              {t("product.decorLabel")}: <span>{ownDecor ? customColor || t("product.decorOther") : t(`decor.${decor.id}`)}</span>
            </p>
            <div className="mk-row product__decors">
              <DecorPicker
                className="decors--ground"
                value={ownDecor ? null : undefined}
                onPick={() => setOwnDecor(false)}
              />
              <button type="button" className="mk-link" aria-expanded={ownDecor} onClick={() => setOwnDecor(!ownDecor)}>
                {t("product.decorFrom200")}
              </button>
            </div>
            {ownDecor && (
              <div className="mk-field product__own-decor">
                <label htmlFor="own-decor">{t("product.decorWhich")}</label>
                <input
                  id="own-decor"
                  type="text"
                  className="mk-input"
                  maxLength={150}
                  value={customColor}
                  onChange={(e) => setCustomColor(e.target.value)}
                  placeholder={t("product.customColorInputPlaceholder")}
                />
                <span className="mk-field__hint">{t("product.decorShown", { decor: t(`decor.${decor.id}`) })}</span>
              </div>
            )}
          </div>

          <div className="product__choices">
            {materials.length > 1 && (
              <div role="group" aria-label={t("product.materialChoice")}>
                <p className="product__label">{t("product.materialChoice")}</p>
                <div className="mk-chips">
                  {materials.map((m) => (
                    <button
                      key={m}
                      type="button"
                      className="mk-chip"
                      aria-pressed={selected?.material === m}
                      onClick={() => pick({ material: m })}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div role="group" aria-label={t("product.sizeLabel")} className="product__sizes">
              <p className="product__label">{t("product.sizeLabel")}</p>
              <div className="mk-chips">
                {sizes.length > SIZES_AS_BUTTONS ? (
                  <CustomSelect
                    value={ownSize ? "" : (selected?.size ?? "")}
                    onChange={(value) => {
                      setOwnSize(false);
                      pick({ size: value });
                    }}
                    ariaLabel={t("product.sizeLabel")}
                    className={ownSize ? undefined : "is-chosen"}
                    options={[
                      ...(ownSize ? [{ value: "", label: t("product.sizeSerial") }] : []),
                      ...sizes.map((s) => ({ value: s, label: sizeText(s) })),
                    ]}
                  />
                ) : (
                  (sizes.length > 0 ? sizes : [""]).map((s) => (
                    <button
                      key={s || "serial"}
                      type="button"
                      className="mk-chip"
                      aria-pressed={!ownSize && (selected?.size ?? "") === s}
                      onClick={() => {
                        setOwnSize(false);
                        if (s) pick({ size: s });
                      }}
                    >
                      {s ? <span className="mk-num">{sizeText(s)}</span> : t("product.sizeSerial")}
                    </button>
                  ))
                )}
                <button type="button" className="mk-chip" aria-pressed={ownSize} onClick={startOwnSize}>
                  {t("product.sizeOwn")}
                </button>
              </div>
            </div>

            {versions.length > 1 && (
              <div role="group" aria-label={t("product.version")}>
                <p className="product__label">{t("product.version")}</p>
                <div className="mk-chips">
                  {versions.map((v, i) => (
                    <button
                      key={v.sku}
                      type="button"
                      className={versionsDiffer ? "product__version" : "mk-chip"}
                      aria-pressed={v.sku === selected?.sku}
                      title={v.sku}
                      onClick={() => setSku(v.sku)}
                    >
                      {versionsDiffer && (
                        <ProductPicture product={product} size={v.size} sku={v.sku} maxWidth={88} maxHeight={104} />
                      )}
                      <span className={v.color ? undefined : "mk-num"}>{v.color || i + 1}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {ownSize && (
            <div className="product__own">
              {(["width", "depth", "height"] as const).map((side) => (
                <div key={side} className="mk-field">
                  <label htmlFor={`own-${side}`}>{t(`product.${side}`)}</label>
                  <input
                    id={`own-${side}`}
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    className="mk-input mk-num"
                    value={own[side]}
                    onChange={(e) => setOwn({ ...own, [side]: millimetres(e.target.value) })}
                  />
                </div>
              ))}
              <div className="mk-field product__own-note">
                <label htmlFor="own-note">{t("product.customNoteLabel")}</label>
                <input
                  id="own-note"
                  type="text"
                  className="mk-input"
                  maxLength={300}
                  value={own.note}
                  onChange={(e) => setOwn({ ...own, note: e.target.value })}
                  placeholder={t("product.customNotePlaceholder")}
                />
              </div>
            </div>
          )}

          <div className="product__price">
            <p>
              {onRequest ? (
                <b className="product__sum">{t("common.priceOnRequest")}</b>
              ) : (
                <>
                  <b className="product__sum">{formatPrice(finalPrice, language)}</b>{" "}
                  {discount && (
                    <>
                      <s className="mk-muted">{formatPrice(price, language)}</s>{" "}
                      <span className="mk-badge mk-badge--sale">−{discount.percentage}%</span>
                    </>
                  )}
                </>
              )}
              <span className="mk-muted product__term">
                {[!onRequest && t("product.vatIncluded"), term].filter(Boolean).join(". ")}
              </span>
            </p>
            <div className="pqty" role="group" aria-label={t("product.quantity")}>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, Math.min(q, maxQuantity) - 1))}
                aria-label={t("cart.decrease")}
                disabled={quantity <= 1}
              >
                <Minus size={20} aria-hidden="true" />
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
                <Plus size={20} aria-hidden="true" />
              </button>
            </div>
          </div>

          {canOrder && (isOwnSize || ownDecor) && <p className="mk-muted">{t("product.customImpactNotice")}</p>}
          {soldOut && <p className="mk-muted">{t("product.outOfStockNote")}</p>}
          {canOrder && product.assemblyAvailable && (
            <label className="mk-check">
              <input type="checkbox" checked={withAssembly} onChange={(e) => setWithAssembly(e.target.checked)} />
              <span>
                {t("product.assemblyOption")}
                {assemblyPrice > 0 ? `: +${formatPrice(assemblyPrice, language)}` : ""}
              </span>
            </label>
          )}

          <div className="product__actions">
            <button type="button" className="mk-btn mk-btn--primary mk-btn--large" disabled={!selected} onClick={add}>
              {t("card.add")}
            </button>
            {canOrder ? (
              <button
                type="button"
                className="mk-btn mk-btn--outline mk-btn--large"
                onClick={() => put() && navigate("/checkout")}
              >
                {t("product.buyNow")}
              </button>
            ) : (
              <a
                href={TELEGRAM_MANAGER}
                target="_blank"
                rel="noreferrer"
                className="mk-btn mk-btn--outline mk-btn--large"
              >
                {t("product.askTelegram")}
              </a>
            )}
          </div>

          <ul className="mk-rules product__facts">
            {type?.place && (
              <li>
                <Link to={catalogHref({ type: type.id, series: seriesId })} className="mk-tap product__wall">
                  {t(type.place.repeat ? "product.fitWall" : "product.fitPlace")}
                  <ArrowRight size={24} aria-hidden="true" />
                </Link>
              </li>
            )}
            <li>{t("product.factDelivery")}</li>
            <li>{t("product.factContract")}</li>
          </ul>
        </div>
      </section>

      {seriesId === "alto" && type && ["document-cabinets", "wardrobes"].includes(type.id) && <Construction />}

      <section className="mk-container product__specs">
        <h2 className="mk-h2 mk-h2--small">{t("product.characteristics")}</h2>
        <ScrollArea label={t("product.characteristics")} className="mk-table-wrap">
          <table className="mk-table">
            <tbody>
              {specs.map(([label, value]) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  <td>{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollArea>

        {variants.length > 1 && (
          <>
            <h3 className="mk-h3 product__subtitle">{t("product.allSizes")}</h3>
            <ScrollArea label={t("product.allSizes")} className="mk-table-wrap">
              <table className="mk-table product__variants">
                <thead>
                  <tr>
                    <th scope="col">{t("product.sizeColumn")}</th>
                    {hasVersions && <th scope="col">{t("product.version")}</th>}
                    {materials.length > 0 && <th scope="col">{t("product.materialChoice")}</th>}
                    <th scope="col">{t("product.skuLabel")}</th>
                    {!onRequest && <th scope="col">{t("product.priceColumn")}</th>}
                  </tr>
                </thead>
                <tbody>
                  {variants.map((v) => {
                    const own = applyDiscount(variantPrice(product, v), discount?.percentage);
                    return (
                      <tr key={v.sku} aria-current={v.sku === selected?.sku ? "true" : undefined}>
                        <td className="mk-num">{sizeText(v.size) || "—"}</td>
                        {hasVersions && <td className="mk-num">{versionNumber(product, v) ?? "—"}</td>}
                        {materials.length > 0 && <td>{v.material || "—"}</td>}
                        <td className="mk-num product__article">{v.sku}</td>
                        {!onRequest && <td>{own > 0 ? formatPrice(own, language) : t("common.priceOnRequest")}</td>}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </ScrollArea>
          </>
        )}

        <div className="product__questions">
          {PRODUCT_REFERENCE_QA.map((item) => (
            <details key={item.id} className="mk-fold">
              <summary>
                {localized(item.question, language)}
                <ChevronDown size={24} aria-hidden="true" />
              </summary>
              <p className="mk-fold__body">{localized(item.answer, language)}</p>
            </details>
          ))}
        </div>
      </section>

      {neighbours.length > 0 && (
        <section className="product__next">
          <div className="mk-container mk-section__head">
            <div>
              <h2 className="mk-h2 mk-h2--small">{t("product.neighbours")}</h2>
              {aboutSeries && <p className="product__series mk-muted">{aboutSeries}</p>}
            </div>
            {series && (
              <Link to={`/series/${series.slug}`} className="mk-link">
                {t("product.wholeSeries", { series: seriesName })}
              </Link>
            )}
          </div>
          <Lineup pieces={neighbours} scale={0.15} label={t("product.neighbours")} ruler={false} />
        </section>
      )}
    </>
  );
}

export default function Product() {
  const { slug } = useParams();
  const { t } = useLanguage();
  const { data, isLoading, isError, refetch } = useProduct(slug);

  return (
    <Layout>
      {isLoading ? (
        <section className="mk-scene product" aria-busy="true">
          <div className="pstage" style={{ minHeight: 640 }} />
          <div className="product__panel">
            <div className="skeleton" style={{ width: "40%", height: 18 }} />
            <div className="skeleton" style={{ width: "90%", height: 48 }} />
            <div className="skeleton" style={{ width: "60%", height: 56 }} />
            <div className="skeleton" style={{ height: 64 }} />
          </div>
        </section>
      ) : isError ? (
        <section className="mk-container">
          <CatalogError onRetry={() => refetch()} />
        </section>
      ) : !data?.product ? (
        <section className="mk-band">
          <NoIndex />
          <div className="mk-container mk-state">
            <h1 className="mk-h1">{t("product.notFound")}</h1>
            <p className="mk-state__text">{t("product.notFoundText")}</p>
            <Link to={CATALOG_PATH} className="mk-btn mk-btn--scene">
              {t("product.backToCatalog")}
            </Link>
          </div>
        </section>
      ) : (
        <ProductDetails key={data.product.slug} product={data.product} offline={data.source === "static"} />
      )}

      {data?.product && <RecentlyViewedSection excludeSlug={data.product.slug} />}
    </Layout>
  );
}
