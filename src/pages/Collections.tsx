// src/pages/Collections.tsx — all series of furniture, each with a few of its models in one scale.
import { useMemo, useState } from "react";
import { CatalogError, ProductGridSkeleton } from "@/components/catalog/CatalogStates";
import { PageHead } from "@/components/common/PageHead";
import { Layout } from "@/components/layout/Layout";
import { DecorPicker } from "@/components/scene/DecorPicker";
import { SEO } from "@/components/SEO";
import { SeriesCard } from "@/components/series/SeriesCard";
import { useLanguage } from "@/contexts/useLanguageHook";
import {
  ASSORTMENT_GROUPS,
  getAssortmentConfig,
  getAssortmentGroupForSeries,
  type AssortmentGroupId,
} from "@/data/catalogueConfig";
import { useProducts } from "@/hooks/useCatalog";
import { useSeries } from "@/hooks/useSeries";
import { useSeriesColumns } from "@/hooks/useSeriesColumns";
import type { ProductData } from "@/lib/api";
import { localized } from "@/lib/catalog";
import { pageSeo } from "@/lib/seo";

const SCALE = 0.085;
export default function Collections() {
  const { t, language } = useLanguage();
  const { data, isLoading, isError, refetch } = useProducts();
  const { series } = useSeries();
  const [group, setGroup] = useState<AssortmentGroupId | "">("");
  const { ref, columns, room } = useSeriesColumns();

  const items = useMemo(() => {
    const bySeries = new Map<string, ProductData[]>();
    for (const p of data?.products ?? []) {
      for (const id of p.collections ?? []) bySeries.set(id, [...(bySeries.get(id) ?? []), p]);
    }
    return series
      .filter((s) => bySeries.has(s.id))
      .map((s) => ({ series: s, products: bySeries.get(s.id)!, group: getAssortmentGroupForSeries(s.id) }));
  }, [data, series]);
  const shown = items.filter((item) => !group || item.group === group);

  return (
    <Layout>
      <SEO {...pageSeo("/series", t)} />
      <PageHead title={t("collections.title")} text={t("collections.description")}>
        <DecorPicker />
      </PageHead>

      <section className="mk-container series-list">
        <div className="mk-chips series-list__chips" role="group" aria-label={t("catalog.assortmentLabel")}>
          <button type="button" className="mk-chip" aria-pressed={!group} onClick={() => setGroup("")}>
            {t("catalog.all")}
          </button>
          {ASSORTMENT_GROUPS.map((g) => (
            <button
              key={g.id}
              type="button"
              className="mk-chip"
              aria-pressed={group === g.id}
              onClick={() => setGroup(g.id)}
            >
              {localized(g.shortName, language)}
            </button>
          ))}
        </div>

        {isLoading ? (
          <ProductGridSkeleton />
        ) : isError ? (
          <CatalogError onRetry={() => refetch()} />
        ) : (
          <div
            ref={ref}
            className="series-grid"
            style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
          >
            {shown.map((item) => (
              <SeriesCard
                key={item.series.id}
                series={item.series}
                products={item.products}
                room={room}
                scale={SCALE}
                kind={localized(getAssortmentConfig(item.group).shortName, language)}
              />
            ))}
          </div>
        )}
      </section>
    </Layout>
  );
}
