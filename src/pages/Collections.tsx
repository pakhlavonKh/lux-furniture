// src/pages/Collections.tsx — furniture series directory organized by category.
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useProducts } from "@/hooks/useCatalog";
import { CatalogError } from "@/components/catalog/CatalogStates";
import { ProductImage } from "@/components/catalog/ProductImage";
import { ASSORTMENT_GROUPS, getAssortmentConfig, getAssortmentGroupForSeries, type AssortmentGroupId } from "@/data/catalogueConfig";
import { collectionCover, collections, localized } from "@/lib/catalog";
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
    for (const p of data?.products ?? []) {
      for (const c of p.collections ?? []) counts.set(c, (counts.get(c) || 0) + 1);
    }
    return collections
      .filter((c) => counts.has(c.id))
      .map((c) => {
        const assortmentId = getAssortmentGroupForSeries(c.id);
        return {
          ...c,
          count: counts.get(c.id) || 0,
          cover: collectionCover(c.slug),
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

        <nav className="chips" style={{ marginBottom: "1.5rem" }} aria-label={t("catalog.assortmentLabel")}>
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
        </nav>

        {isError ? (
          <CatalogError onRetry={() => refetch()} />
        ) : (
          <div className="cgrid">
            {(isLoading ? collections.slice(0, 8) : items).map((c) => {
              const assortmentLabel =
                "assortment" in c
                  ? localized(c.assortment.shortName, language)
                  : "";
              return (
                <Link key={c.id} to={`/series/${c.slug}`} className="ccard">
                  <div className="ccard__media">
                    {isLoading ? (
                      <div className="skeleton" style={{ width: "100%", height: "100%" }} />
                    ) : (
                      <ProductImage src={collectionCover(c.slug)} alt={t(c.nameKey)} label={t(c.nameKey)} />
                    )}
                  </div>
                  <div className="ccard__body">
                    {assortmentLabel && <span className="ccard__cat">{assortmentLabel}</span>}
                    <h2 className="ccard__title">{t(c.nameKey)}</h2>
                    {"count" in c && (
                      <span className="ccard__count">
                        {t("collections.productsCount", { count: (c as { count: number }).count })}
                      </span>
                    )}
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
