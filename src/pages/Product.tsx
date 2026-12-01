// src/pages/Product.tsx — product details: gallery, options, price / price request, add to cart.
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, Minus, Phone, Plus, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useDiscounts, useProduct, useProducts } from "@/hooks/useCatalog";
import { ProductImage } from "@/components/catalog/ProductImage";
import { ProductCard } from "@/components/catalog/ProductCard";
import { CatalogError } from "@/components/catalog/CatalogStates";
import { SHOP_PHONE, SHOP_PHONE_LABEL } from "@/lib/site";
import type { ProductData } from "@/lib/api";
import { resolveMediaUrl } from "@/lib/api";
import {
  activeVariants,
  applyDiscount,
  categories,
  discountFor,
  getCollectionMeta,
  isOrderableId,
  localized,
  productName,
  productSeries,
  subcategories,
  variantLabel,
  variantPrice,
} from "@/lib/catalog";
import { addToCart, MAX_QUANTITY } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import "@/components/catalog/catalog.css";
import "./product-page.css";

function Gallery({ product, name, seriesName }: { product: ProductData; name: string; seriesName: string }) {
  const { t } = useLanguage();
  const images = useMemo(
    () => (product.images || []).map((img) => resolveMediaUrl(img.url)).filter(Boolean),
    [product.images]
  );
  const [index, setIndex] = useState(0);
  const current = images[index] || images[0];

  return (
    <div className="pgallery">
      <div className="pgallery__main">
        <ProductImage src={current} alt={t("product.photoAlt", { name, index: index + 1 })} label={seriesName} priority />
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
  const category = categories.find((c) => c.id === product.category);
  const subcategory = subcategories.find((s) => s.id === product.subcategory);

  const variants = activeVariants(product);
  const [selectedSku, setSelectedSku] = useState(variants[0]?.sku);
  const [quantity, setQuantity] = useState(1);
  const selected = variants.find((v) => v.sku === selectedSku) || variants[0];

  const price = variantPrice(product, selected);
  const onRequest = price <= 0;
  const discount = onRequest ? undefined : discountFor(product._id, discounts);
  const finalPrice = applyDiscount(price, discount?.percentage);
  const canOrder = !onRequest && !offline && isOrderableId(product._id) && Boolean(selected);

  const description = localized(product.description, language);
  const related = useMemo(
    () =>
      (catalog?.products || [])
        .filter((p) => p.slug !== product.slug && seriesId && (p.collections || []).includes(seriesId))
        .slice(0, 4),
    [catalog, product.slug, seriesId]
  );

  const requestUrl = `/contact?product=${encodeURIComponent(product.slug)}&name=${encodeURIComponent(
    [name, seriesName, selected ? variantLabel(selected) : ""].filter(Boolean).join(" · ")
  )}`;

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
        size: selected.size,
        color: selected.color,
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
        title={`${name}${seriesName ? ` ${seriesName}` : ""} | Manaku`}
        description={localized(product.shortDescription, language) || name}
        url={`https://lux-furniture-demo.netlify.app/product/${product.slug}`}
      />

      <nav className="pbreadcrumb" aria-label="breadcrumb">
        <Link to="/">{t("breadcrumb.catalog")}</Link>
        {category && (
          <>
            <span aria-hidden="true">/</span>
            <Link to={`/?category=${category.id}`}>{t(category.nameKey)}</Link>
          </>
        )}
        {subcategory && (
          <>
            <span aria-hidden="true">/</span>
            <Link to={`/?category=${subcategory.categoryId}&subcategory=${subcategory.id}`}>
              {t(subcategory.nameKey)}
            </Link>
          </>
        )}
      </nav>

      <div className="pdetail">
        <Gallery key={product.slug} product={product} name={name} seriesName={seriesName} />

        <div className="pinfo">
          {seriesMeta && (
            <Link to={`/collections/${seriesMeta.slug}`} className="pinfo__series">
              {t("common.series")} {seriesName}
            </Link>
          )}
          <h1 className="pinfo__title">{name}</h1>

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

          {canOrder ? (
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
              <button type="button" className="btn-luxury pbuy__add" onClick={handleAdd}>
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                {t("product.addToCart")}
              </button>
            </div>
          ) : (
            <div className="prequest">
              <p className="prequest__note">
                {onRequest ? t("product.requestPriceNote") : t("product.orderOffline")}
              </p>
              <div className="prequest__actions">
                {onRequest && (
                  <Link to={requestUrl} className="btn-luxury">
                    {t("product.requestPrice")}
                  </Link>
                )}
                <a href={`tel:${SHOP_PHONE}`} className="btn-ghost-luxury">
                  <Phone className="w-4 h-4" aria-hidden="true" />
                  {SHOP_PHONE_LABEL}
                </a>
              </div>
            </div>
          )}

          {product.availability === "made_to_order" && (
            <p className="pinfo__availability">{t("product.madeToOrder")}</p>
          )}

          {description && (
            <section className="pinfo__description">
              <h2>{t("product.description")}</h2>
              <p>{description}</p>
            </section>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="prelated">
          <h2 className="prelated__title">
            {t("common.series")} {seriesName}
          </h2>
          <div className="pgrid pgrid--wide">
            {related.map((p) => (
              <ProductCard key={p._id || p.slug} product={p} discounts={discounts} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

const Product = () => {
  const { slug } = useParams();
  const { t } = useLanguage();
  const { data, isLoading, isError, refetch } = useProduct(slug);

  useEffect(() => {
    if (data?.source === "static") console.warn("Showing product from the bundled catalog (API unavailable)");
  }, [data?.source]);

  return (
    <Layout>
      <section className="product-page container-luxury">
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
            <Link to="/" className="btn-ghost-luxury">
              {t("product.backToCatalog")}
            </Link>
          </div>
        ) : (
          <ProductDetails key={data.product.slug} product={data.product} offline={data.source === "static"} />
        )}
      </section>
    </Layout>
  );
};

export default Product;
