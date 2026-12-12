// src/pages/Collections.tsx — furniture series directory organized by category. A series without a
// scene cover shows a photo of one of its own products, so no card is left as an empty placeholder.
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useProducts } from "@/hooks/useCatalog";
import { CatalogError } from "@/components/catalog/CatalogStates";
import { ProductImage } from "@/components/catalog/ProductImage";
import { ASSORTMENT_GROUPS, getAssortmentConfig, getAssortmentGroupForSeries, type AssortmentGroupId } from "@/data/catalogueConfig";
import { collectionCover, collections, localized, primaryImage } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";
import { cn } from "@/lib/utils";
import "@/components/catalog/catalog.css";
import "./collections-page.css";

const CollectionsPage = () => {
  const { t, language } = useLanguage();
  const { data, isLoading, isError, refetch } = useProducts();
  const [selectedGroup, setSelectedGroup] = useState<AssortmentGroupId | "">("");

  const items = useMemo(() => {
    const counts = new Map<string, number>();
    const productPhotos = new Map<string, string>();
    for (const p of data?.products ?? []) {
      for (const c of p.collections ?? []) {
        counts.set(c, (counts.get(c) || 0) + 1);
        if (!productPhotos.has(c)) {
          const photo = primaryImage(p);
          if (photo) productPhotos.set(c, photo);
        }
      }
    }
    return collections
      .filter((c) => counts.has(c.id))
      .map((c) => {
        const assortmentId = getAssortmentGroupForSeries(c.id);
        return {
          ...c,
          count: counts.get(c.id) || 0,
          cover: collectionCover(c.slug),
          productPhoto: productPhotos.get(c.id),
          assortmentId,
          assortment: getAssortmentConfig(assortmentId),
        };
      })
      .filter((c) => !selectedGroup || c.assortmentId === selectedGroup)
      .sort((a, b) => Number(Boolean(b.cover)) - Number(Boolean(a.cover)) || a.displayOrder - b.displayOrder);
  }, [data, selectedGroup]);

  return (
    <Layout>
      <SEO
        title={t("collections.seo.title")}
        description={t("collections.seo.description")}
        url={`${SITE_URL}/series`}
      />

      <section className="collections-page mk-container">
        <nav className="pbreadcrumb" aria-label="breadcrumb">
          <Link to="/">{t("breadcrumb.catalog")}</Link>
          <span aria-hidden="true">/</span>
          <span>{t("collections.title")}</span>
        </nav>

        <header className="collections-page__head">
          <h1 className="collections-page__title">{t("collections.title")}</h1>
          <p className="collections-page__text">{t("collections.description")}</p>
        </header>

        <div className="chips collections-page__chips" role="group" aria-label={t("catalog.assortmentLabel")}>
          <button
            type="button"
            className={cn("chip", !selectedGroup && "chip--active")}
            onClick={() => setSelectedGroup("")}
          >
            {t("catalog.all")}
          </button>
          {ASSORTMENT_GROUPS.map((group) => (
            <button
              key={group.id}
              type="button"
              className={cn("chip", selectedGroup === group.id && "chip--active")}
              onClick={() => setSelectedGroup(group.id)}
            >
              {localized(group.shortName, language)}
            </button>
          ))}
        </div>

        {isError ? (
          <CatalogError onRetry={() => refetch()} />
        ) : (
          <div className="cgrid">
            {isLoading
              ? collections.slice(0, 8).map((c) => (
                  <div key={c.id} className="ccard" aria-hidden="true">
                    <div className="ccard__media">
                      <div className="skeleton ccard__skeleton" />
                    </div>
                    <div className="ccard__body">
                      <span className="ccard__title">{t(c.nameKey)}</span>
                    </div>
                  </div>
                ))
              : items.map((c) => {
                  const name = t(c.nameKey);
                  const isProductShot = !c.cover && Boolean(c.productPhoto);
                  return (
                    <Link key={c.id} to={`/series/${c.slug}`} className="ccard">
                      <div className={cn("ccard__media", isProductShot && "ccard__media--product")}>
                        <ProductImage src={c.cover || c.productPhoto} alt={name} label={name} />
                      </div>
                      <div className="ccard__body">
                        <span className="ccard__cat">{localized(c.assortment.shortName, language)}</span>
                        <h2 className="ccard__title">{name}</h2>
                        <span className="ccard__count">{t("collections.productsCount", { count: c.count })}</span>
                      </div>
                    </Link>
                  );
                })}
          </div>
        )}
      </section>
    </Layout>
  );
};

export default CollectionsPage;
