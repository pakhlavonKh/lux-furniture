// src/pages/Product.tsx — one model: a light room at the left, a few choices and one button at the
// right. Everything that is asked for after the choice is folded under the button.
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { CatalogError } from "@/components/catalog/CatalogStates";
import { ModelGrid } from "@/components/catalog/ModelGrid";
import { ProductPicture } from "@/components/catalog/ProductPicture";
import { CustomSelect } from "@/components/common/CustomSelect";
import { Fold } from "@/components/common/Fold";
import { PageHead } from "@/components/common/PageHead";
import { Layout } from "@/components/layout/Layout";
import { ProductStage } from "@/components/product/ProductStage";
import { DecorPicker } from "@/components/scene/DecorPicker";
import { NoIndex, SEO } from "@/components/SEO";
import { useLanguage } from "@/contexts/useLanguageHook";
import { getAssortmentGroupForProduct } from "@/data/catalogueConfig";
import { WARRANTY_MONTHS } from "@/data/companyInfo";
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
  splitName,
  stockLeft,
  uploadedPhotos,
  variantPrice,
  versionNumber,
} from "@/lib/catalog";
import { addToCart } from "@/lib/cart";
import { CATALOG_PATH, catalogHref } from "@/lib/catalogUrl";
import { useDecor } from "@/lib/decor";
import { familiesOf, familyOf } from "@/lib/families";
import { formatPrice } from "@/lib/format";
import type { GridItem } from "@/lib/gridItems";
import { cleanSelection, millimetres } from "@/lib/productConfig";
import { productMaterial, productShortDescription } from "@/lib/productSummary";
import { recordProductView } from "@/lib/recentlyViewed";
import { requestItem } from "@/lib/requestItem";
import { productSeo } from "@/lib/seoModels";
import { productFactRows } from "@/lib/seriesFacts";
import { dimensionsOf, shotOf } from "@/lib/shots";
import { TELEGRAM_MANAGER } from "@/lib/site";
import "./product-page.css";

/** More sizes than that are easier to find in a list. */
const SIZES_AS_BUTTONS = 4;
/** Other models of the family before "and eleven more". */
const SIBLINGS_SHOWN = 5;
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
  const title = splitName(productName(product, language));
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
  const [own, setOwn] = useState({ width: "", depth: "", height: "" });
  const [ownDecor, setOwnDecor] = useState(false);
  const [customColor, setCustomColor] = useState("");
  const [withAssembly, setWithAssembly] = useState(false);

  useEffect(() => recordProductView(product), [product]);

  const size = dimensionsOf(product, selected?.size);
  const startOwnSize = (changes: Partial<typeof own> = {}) => {
    setOwnSize(true);
    setOwn((prev) => ({
      ...(prev.width || !size
        ? prev
        : { width: String(size.width), depth: String(size.depth), height: String(size.height) }),
      ...changes,
    }));
  };
  const pickSize = (value: string) => {
    setOwnSize(false);
    setOwn({ width: "", depth: "", height: "" });
    if (value) pick({ size: value });
  };
  const isOwnSize =
    ownSize &&
    (!size ||
      Number(own.width) !== size.width ||
      Number(own.depth) !== size.depth ||
      Number(own.height) !== size.height);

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
  const canOrder =
    !onRequest && !offline && !soldOut && isOrderableId(product._id) && Boolean(selected) && stockLeft(product, selected) > 0;
  const assemblyPrice = assemblyPriceOf(product);
  const days = Number(product.productionTimeDays);
  /** "Made to order" goes without saying, the other two are said. */
  const status = product.availability === "made_to_order" ? "" : t(availabilityLabelKey(product, selected));
  const term =
    isOwnSize || ownDecor
      ? t("product.termOwn")
      : product.availability === "in_stock"
        ? ""
        : days > 0
          ? t("product.termDays", { days })
          : t("product.termFrom");

  const put = (): boolean => {
    if (!selected) return false;
    addToCart(
      requestItem(product, selected, language, {
        selection,
        assembly: canOrder && withAssembly && Boolean(product.assemblyAvailable),
      })
    );
    return true;
  };
  const add = () => {
    if (!put()) return;
    toast.success(t("card.added"), {
      action: { label: t("card.openRequest"), onClick: () => navigate("/cart") },
    });
  };

  // ---------- around the model ----------
  const photos = useMemo(() => {
    const image = resolveMediaUrl(selected?.image?.url);
    return [...new Set([...(image ? [image] : []), ...uploadedPhotos(product)])];
  }, [product, selected]);
  const description = localized(product.description, language) || productShortDescription(product, seriesName, language);
  const warranty = product.warrantyMonths || WARRANTY_MONTHS;
  const family = useMemo(() => familyOf(catalog?.products ?? [], product), [catalog, product]);
  const typeHref = type ? catalogHref({ type: type.id }) : CATALOG_PATH;

  // The catalogue gives one figure for all tables of the series made for meetings.
  const forMeetings =
    type?.id === "conference-tables" && getAssortmentGroupForProduct(product) === "conference-reception";
  const specs: [string, string][] = [
    [t("product.skuLabel"), productArticleSku(product, selected)],
    [t("product.dimensionsLabel"), size ? `${size.width} × ${size.depth} × ${size.height} ${t("common.mm")}` : ""],
    [t("product.materialLabel"), productMaterial(product, selected, language)],
    ...productFactRows(profile, type?.id, Boolean(shotOf(product.slug, selected?.size, selected?.sku)?.opens), t, language),
    [t("product.loadLabel"), forMeetings ? t("product.loadValue", { kg: t("meetingTables.load.figure") }) : ""],
    [t("product.weightLabel"), Number(product.weight) > 0 ? t("product.weightValue", { kg: Number(product.weight) }) : ""],
    [t("product.warrantyTitle"), t("product.warrantyValue", { months: warranty })],
  ].filter(([, value]) => value) as [string, string][];

  return (
    <>
      <SEO {...productSeo(product, seriesName, t, language)} />

      <section className="product">
        <ProductStage
          key={product.slug}
          product={product}
          name={name}
          pigment={type?.pigment}
          size={selected?.size}
          sku={selected?.sku}
          own={ownSize ? { width: Number(own.width) || undefined, height: Number(own.height) || undefined } : undefined}
          onPull={(width) => startOwnSize({ width: String(width) })}
          photos={photos}
          openLabel={t(type && WITH_DOORS.includes(type.id) ? "product.viewOpenDoors" : "product.viewOpen")}
        />

        <div className="product__panel">
          <div>
            <Link to={typeHref} className="product__back">
              {type ? t(`furnitureTypes.${type.id}`) : t("nav.catalog")}
            </Link>
            <h1 className="product__title">
              {title.name}{" "}
              {series && (
                <Link to={`/series/${series.slug}`} className="product__series">
                  {seriesName}
                </Link>
              )}
              {title.detail && <span className="product__detail">{title.detail}</span>}
            </h1>
            {description && <p className="product__text">{description}</p>}
          </div>

          {family.length > 1 && <Siblings family={family} current={product.slug} />}

          <div role="group" aria-label={t("product.sizeLabel")}>
            <p className="product__label">{t("product.sizeLabel")}</p>
            <div className="mk-chips">
              {sizes.length > SIZES_AS_BUTTONS ? (
                <CustomSelect
                  value={ownSize ? "" : (selected?.size ?? "")}
                  onChange={pickSize}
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
                    onClick={() => pickSize(s)}
                  >
                    {s ? <span className="mk-num">{sizeText(s)}</span> : t("product.sizeSerial")}
                  </button>
                ))
              )}
              <button type="button" className="mk-chip" aria-pressed={ownSize} onClick={() => startOwnSize()}>
                {t("product.sizeOwn")}
              </button>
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
              </div>
            )}
          </div>

          {versions.length > 1 && (
            <div role="group" aria-label={t("product.version")}>
              <p className="product__label">{t("product.version")}</p>
              <div className={versionsDiffer ? "siblings" : "mk-chips"}>
                {versions.map((v, i) => (
                  <button
                    key={v.sku}
                    type="button"
                    className={versionsDiffer ? "siblings__item" : "mk-chip"}
                    aria-pressed={v.sku === selected?.sku}
                    aria-label={versionsDiffer ? `${t("product.version")} ${v.color || i + 1}` : undefined}
                    title={v.sku}
                    onClick={() => setSku(v.sku)}
                  >
                    {versionsDiffer ? (
                      <ProductPicture product={product} size={v.size} sku={v.sku} maxWidth={54} maxHeight={54} />
                    ) : (
                      v.color || i + 1
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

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

          <div>
            <p className="product__label">
              {t("product.decorLabel")}{" "}
              <span>{ownDecor ? customColor || t("product.decorOther") : t(`decor.${decor.id}`)}</span>
            </p>
            <div className="product__decors">
              <DecorPicker value={ownDecor ? null : undefined} onPick={() => setOwnDecor(false)} />
              <button
                type="button"
                className="product__more-decors"
                aria-expanded={ownDecor}
                aria-label={t("product.decorFrom200")}
                title={t("product.decorFrom200")}
                onClick={() => setOwnDecor(!ownDecor)}
              >
                +200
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
              </div>
            )}
          </div>

          {canOrder && product.assemblyAvailable && (
            <label className="mk-check">
              <input type="checkbox" checked={withAssembly} onChange={(e) => setWithAssembly(e.target.checked)} />
              <span>
                {t("product.assemblyOption")}
                {assemblyPrice > 0 ? `: +${formatPrice(assemblyPrice, language)}` : ""}
              </span>
            </label>
          )}

          <div className="product__buy">
            <p className="product__price">
              {onRequest ? (
                <b>{t("common.priceOnRequest")}</b>
              ) : (
                <>
                  <b>{formatPrice(finalPrice, language)}</b>{" "}
                  {discount && (
                    <>
                      <s>{formatPrice(price, language)}</s>{" "}
                      <span className="mk-badge mk-badge--sale">−{discount.percentage}%</span>
                    </>
                  )}
                </>
              )}
              <span>{[!onRequest && t("product.vatIncluded"), status, term].filter(Boolean).join(". ")}</span>
            </p>
            <div className="product__buttons">
              {canOrder && (
                <button
                  type="button"
                  className="mk-btn mk-btn--outline mk-btn--large"
                  onClick={() => put() && navigate("/checkout")}
                >
                  {t("product.buyNow")}
                </button>
              )}
              <button type="button" className="mk-btn mk-btn--primary mk-btn--large" disabled={!selected} onClick={add}>
                {t("card.add")}
              </button>
            </div>
          </div>
          {canOrder && (isOwnSize || ownDecor) && <p className="mk-muted">{t("product.customImpactNotice")}</p>}
          {soldOut && <p className="mk-muted">{t("product.outOfStockNote")}</p>}

          <div className="product__folds">
            <Fold title={t("product.characteristics")}>
              <dl className="mk-rows">
                {specs.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </Fold>
            {variants.length > 1 && (
              <Fold title={t("product.allSizes")}>
                <ul className="product__variants">
                  {variants.map((v) => {
                    const cost = applyDiscount(variantPrice(product, v), discount?.percentage);
                    const version = versionNumber(product, v);
                    return (
                      <li key={v.sku} aria-current={v.sku === selected?.sku ? "true" : undefined}>
                        <span className="mk-num">
                          {sizeText(v.size) || name}
                          {cost > 0 && <b>{formatPrice(cost, language)}</b>}
                        </span>
                        <span>
                          {[version && t("cart.version", { number: version }), v.material, v.sku].filter(Boolean).join(", ")}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </Fold>
            )}
            <Fold title={t("product.delivery")}>
              <p>
                {t("product.factDelivery")}. {t("product.factContract")}.{" "}
                <Link to="/delivery" className="mk-link">
                  {t("product.deliveryMore")}
                </Link>
              </p>
            </Fold>
            <a href={TELEGRAM_MANAGER} target="_blank" rel="noreferrer" className="product__ask">
              {t("product.askTelegram")}
            </a>
          </div>
        </div>
      </section>

      <Around product={product} products={catalog?.products ?? []} />
    </>
  );
}

/** The other models of the family: a tap changes the model, the page stays where it is. */
function Siblings({ family, current }: { family: ProductData[]; current: string }) {
  const { t, language } = useLanguage();
  const [all, setAll] = useState(family.length <= SIBLINGS_SHOWN);
  const index = family.findIndex((p) => p.slug === current);
  const { state } = useLocation();
  const open = useRef<HTMLAnchorElement>(null);
  // On a phone the line is scrolled sideways: the open model is brought into it. Who came here from
  // another model of the line goes on from the same place.
  useEffect(() => {
    const item = open.current;
    const line = item?.parentElement;
    if (!item || !line) return;
    line.scrollLeft = item.offsetLeft - line.offsetLeft - (line.clientWidth - item.clientWidth) / 2;
    if (state?.inFamily) item.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when the page of the model opens
  }, []);
  // The open model is always among those on the screen.
  const shown = all || index >= SIBLINGS_SHOWN - 1 ? family : family.slice(0, SIBLINGS_SHOWN - 1);
  return (
    <nav aria-label={t("product.models")} className="siblings">
      {shown.map((product) => {
        const [variant] = activeVariants(product);
        const name = productName(product, language);
        return (
          <Link
            key={product.slug}
            to={`/product/${product.slug}`}
            ref={product.slug === current ? open : undefined}
            replace
            preventScrollReset
            state={{ inFamily: true }}
            className="siblings__item"
            aria-label={name}
            title={name}
            aria-current={product.slug === current ? "true" : undefined}
          >
            <ProductPicture product={product} size={variant?.size} sku={variant?.sku} maxWidth={54} maxHeight={54} priority />
          </Link>
        );
      })}
      {shown.length < family.length && (
        <button
          type="button"
          className="siblings__item"
          aria-label={t("product.moreModels", { count: family.length - shown.length })}
          onClick={() => setAll(true)}
        >
          +{family.length - shown.length}
        </button>
      )}
    </nav>
  );
}

const AROUND = 4;

/** What else there is in the series; of a series with a single type, the same type of other series. */
function Around({ product, products }: { product: ProductData; products: ProductData[] }) {
  const { t, language } = useLanguage();
  const { seriesBySlug } = useSeries();
  const seriesId = productSeries(product);
  const series = seriesBySlug(seriesId);
  const type = typeOfSubcategory(product.subcategory);

  const { items, ofSeries } = useMemo(() => {
    const own = new Set(familyOf(products, product).map((p) => p.slug));
    const others = familiesOf(products.filter((p) => !own.has(p.slug)));
    const same = others.filter((f) => seriesId && f.series === seriesId);
    const ofSeries = same.length >= 2;
    const near = ofSeries ? same : others.filter((f) => type && f.type === type.id);
    const items: GridItem[] = near.slice(0, AROUND).map((family) => ({
      key: family.key,
      product: family.products[0],
      products: family.products,
      name:
        (ofSeries && family.type && t(`furnitureTypes.${family.type}`)) ||
        seriesBySlug(family.series)?.name ||
        productName(family.products[0], language),
    }));
    return { items, ofSeries };
  }, [products, product, seriesId, type, t, language, seriesBySlug]);

  if (items.length === 0) return null;
  return (
    <section className="mk-container product__around">
      <div className="product__around-head">
        <h2 className="mk-h2 mk-h2--small">
          {ofSeries && series ? t("product.moreOfSeries", { series: series.name }) : t("product.moreOfType")}
        </h2>
        <Link
          to={ofSeries && series ? `/series/${series.slug}` : catalogHref({ type: type?.id })}
          className="mk-link"
        >
          {t("product.seeAll")}
        </Link>
      </div>
      <ModelGrid items={items} opens={false} />
    </section>
  );
}

export default function Product() {
  const { slug } = useParams();
  const { t } = useLanguage();
  const { data, isLoading, isError, refetch } = useProduct(slug);

  return (
    <Layout>
      {isLoading ? (
        <section className="product" aria-busy="true">
          <div className="pstage" />
          <div className="product__panel">
            <div className="skeleton" style={{ width: "80%", height: 48 }} />
            <div className="skeleton" style={{ width: "60%", height: 56 }} />
            <div className="skeleton" style={{ height: 62, borderRadius: 31 }} />
          </div>
        </section>
      ) : isError ? (
        <section className="mk-container">
          <CatalogError onRetry={() => refetch()} />
        </section>
      ) : !data?.product ? (
        <>
          <NoIndex />
          <PageHead title={t("product.notFound")} text={t("product.notFoundText")}>
            <Link to={CATALOG_PATH} className="mk-btn mk-btn--primary">
              {t("product.backToCatalog")}
            </Link>
          </PageHead>
        </>
      ) : (
        <ProductDetails key={data.product.slug} product={data.product} offline={data.source === "static"} />
      )}
    </Layout>
  );
}
