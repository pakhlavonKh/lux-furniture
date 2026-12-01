// src/pages/Collections.tsx — list of furniture series that have products.
import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useProducts } from "@/hooks/useCatalog";
import { CatalogError } from "@/components/catalog/CatalogStates";
import { ProductImage } from "@/components/catalog/ProductImage";
import { collectionCover, collections } from "@/lib/catalog";
import "@/components/catalog/catalog.css";
import "./collections-page.css";

const CollectionsPage = () => {
  const { t } = useLanguage();
  const { data, isLoading, isError, refetch } = useProducts();

  const items = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of data?.products ?? []) {
      for (const c of p.collections ?? []) counts.set(c, (counts.get(c) || 0) + 1);
    }
    return collections
      .filter((c) => counts.has(c.id))
      .map((c) => ({ ...c, count: counts.get(c.id) || 0, cover: collectionCover(c.slug) }))
      // Series with photos first, then by catalog order.
      .sort((a, b) => Number(Boolean(b.cover)) - Number(Boolean(a.cover)) || a.displayOrder - b.displayOrder);
  }, [data]);

  return (
    <Layout>
      <SEO
        title={t("collections.seo.title")}
        description={t("collections.seo.description")}
        url="https://lux-furniture-demo.netlify.app/collections"
      />

      <section className="collections-page container-luxury">
        <header className="collections-page__head">
          <h1 className="collections-page__title">{t("collections.title")}</h1>
          <p className="collections-page__text">{t("collections.description")}</p>
        </header>

        {isError ? (
          <CatalogError onRetry={() => refetch()} />
        ) : (
          <div className="cgrid">
            {(isLoading ? collections.slice(0, 6) : items).map((c) => (
              <Link key={c.id} to={`/collections/${c.slug}`} className="ccard">
                <div className="ccard__media">
                  {isLoading ? (
                    <div className="skeleton" style={{ width: "100%", height: "100%" }} />
                  ) : (
                    <ProductImage src={collectionCover(c.slug)} alt={t(c.nameKey)} label={t(c.nameKey)} />
                  )}
                </div>
                <div className="ccard__body">
                  <h2 className="ccard__title">{t(c.nameKey)}</h2>
                  {"count" in c && (
                    <span className="ccard__count">
                      {t("collections.productsCount", { count: (c as { count: number }).count })}
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </Layout>
  );
};

export default CollectionsPage;
