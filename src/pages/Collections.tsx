// src/pages/Collections.tsx — series of furniture by what they are for, each in one picture.
import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CatalogError, ProductGridSkeleton } from "@/components/catalog/CatalogStates";
import { ProductPicture } from "@/components/catalog/ProductPicture";
import { PageHead } from "@/components/common/PageHead";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { useLanguage } from "@/contexts/useLanguageHook";
import { ASSORTMENT_GROUPS, getAssortmentGroupForSeries } from "@/data/catalogueConfig";
import { useProducts } from "@/hooks/useCatalog";
import { useElementWidth } from "@/hooks/useElementWidth";
import { useSeries } from "@/hooks/useSeries";
import type { ProductData } from "@/lib/api";
import { activeVariants, localized } from "@/lib/catalog";
import { pageSeo } from "@/lib/seo";
import "@/components/catalog/catalog.css";
import "@/components/series/series.css";

export default function Collections() {
  const { t, language } = useLanguage();
  const [params] = useSearchParams();
  const { data, isLoading, isError, refetch } = useProducts();
  const { series } = useSeries();
  const [ref, width] = useElementWidth<HTMLUListElement>(1312);
  const columns = width >= 1180 ? 5 : width >= 700 ? 4 : 2;
  const gap = width >= 700 ? 16 : 10;
  const tile = (width - gap * (columns - 1)) / columns;
  const group = ASSORTMENT_GROUPS.find((g) => g.id === params.get("group")) ?? ASSORTMENT_GROUPS[0];

  const shown = useMemo(() => {
    const first = new Map<string, ProductData>();
    for (const p of data?.products ?? []) for (const id of p.collections ?? []) if (!first.has(id)) first.set(id, p);
    return series.flatMap((s) => {
      const product = first.get(s.id);
      return product && getAssortmentGroupForSeries(s.id) === group.id ? [{ series: s, product }] : [];
    });
  }, [data, series, group]);

  return (
    <Layout>
      <SEO {...pageSeo("/series", t)} />
      <PageHead title={t("nav.series")}>
        <nav className="mk-chips mk-chips--line" aria-label={t("catalog.assortmentLabel")}>
          {ASSORTMENT_GROUPS.map((g) => (
            <Link
              key={g.id}
              to={`/series?group=${g.id}`}
              replace
              preventScrollReset
              className="mk-chip"
              aria-current={g.id === group.id ? "true" : undefined}
            >
              {localized(g.shortName, language)}
            </Link>
          ))}
        </nav>
      </PageHead>

      <section className="mk-container series-list">
        {isLoading ? (
          <ProductGridSkeleton />
        ) : isError ? (
          <CatalogError onRetry={() => refetch()} />
        ) : (
          <ul
            ref={ref}
            className="models"
            style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gap: `${gap * 2}px ${gap}px` }}
          >
            {shown.map(({ series: s, product }) => {
              const [variant] = activeVariants(product);
              return (
                <li key={s.id}>
                  <Link to={`/series/${s.slug}`} className="model">
                    <span className="model__stage">
                      {s.photo ? (
                        <img src={s.photo} alt="" loading="lazy" className="series-photo" />
                      ) : (
                        <ProductPicture
                          product={product}
                          size={variant?.size}
                          sku={variant?.sku}
                          maxWidth={tile * 0.74}
                          maxHeight={tile * 0.64}
                        />
                      )}
                    </span>
                    <span className="model__name">{s.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </Layout>
  );
}
