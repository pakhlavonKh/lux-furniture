// src/pages/CollectionDetail.tsx — all products of one series.
import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useDiscounts, useProducts } from "@/hooks/useCatalog";
import { ProductCard } from "@/components/catalog/ProductCard";
import { CatalogEmpty, CatalogError, ProductGridSkeleton } from "@/components/catalog/CatalogStates";
import { collectionCover, getCollectionMeta } from "@/lib/catalog";
import "@/components/catalog/catalog.css";
import "./collections-page.css";

const CollectionDetail = () => {
  const { slug } = useParams();
  const { t } = useLanguage();
  const { data, isLoading, isError, refetch } = useProducts();
  const { discounts } = useDiscounts();

  const collection = getCollectionMeta(slug);
  const products = useMemo(
    () => (data?.products ?? []).filter((p) => collection && (p.collections || []).includes(collection.id)),
    [data, collection]
  );

  if (!collection) {
    return (
      <Layout>
        <section className="collections-page container-luxury">
          <div className="cstate">
            <h1 className="collections-page__title">{t("collections.notFound")}</h1>
            <Link to="/collections" className="btn-ghost-luxury">
              {t("collections.backToCollections")}
            </Link>
          </div>
        </section>
      </Layout>
    );
  }

  const name = t(collection.nameKey);
  const description = t(collection.descriptionKey);
  const hasDescription = description && description !== collection.descriptionKey;
  const cover = collectionCover(collection.slug);

  return (
    <Layout>
      <SEO
        title={`${name} | Manaku`}
        description={hasDescription ? description : name}
        url={`https://lux-furniture-demo.netlify.app/collections/${collection.slug}`}
      />

      <section className="collections-page container-luxury">
        <nav className="pbreadcrumb" aria-label="breadcrumb">
          <Link to="/collections">{t("navigation.collections")}</Link>
          <span aria-hidden="true">/</span>
          <span>{name}</span>
        </nav>

        <header className={cover ? "cdetail-hero cdetail-hero--image" : "cdetail-hero"}>
          {cover && <img src={cover} alt={name} className="cdetail-hero__image" />}
          <div className="cdetail-hero__text">
            <p className="pcard__series">{t("common.series")}</p>
            <h1 className="collections-page__title">{name}</h1>
            {hasDescription && <p className="collections-page__text">{description}</p>}
            {!isLoading && (
              <p className="catalog-page__count">{t("collections.productsCount", { count: products.length })}</p>
            )}
          </div>
        </header>

        {isLoading ? (
          <ProductGridSkeleton />
        ) : isError ? (
          <CatalogError onRetry={() => refetch()} />
        ) : products.length === 0 ? (
          <CatalogEmpty>
            <Link to="/collections" className="btn-ghost-luxury">
              {t("collections.backToCollections")}
            </Link>
          </CatalogEmpty>
        ) : (
          <div className="pgrid pgrid--wide">
            {products.map((p, i) => (
              <ProductCard key={p._id || p.slug} product={p} discounts={discounts} priority={i < 4} />
            ))}
          </div>
        )}
      </section>
    </Layout>
  );
};

export default CollectionDetail;
