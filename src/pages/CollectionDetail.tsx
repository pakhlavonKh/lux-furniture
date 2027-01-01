// src/pages/CollectionDetail.tsx — one series: all of its models on one floor, then the list with
// prices, the facts and similar series.
import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CatalogEmpty, CatalogError, ProductGridSkeleton } from "@/components/catalog/CatalogStates";
import { Lineup } from "@/components/catalog/Lineup";
import { MeetingTables } from "@/components/catalog/MeetingTables";
import { ModelGrid } from "@/components/catalog/ModelGrid";
import { OrderRequestModal } from "@/components/common/OrderRequestModal";
import { PageHead } from "@/components/common/PageHead";
import { ScrollArea } from "@/components/common/ScrollArea";
import { Layout } from "@/components/layout/Layout";
import { DecorPicker } from "@/components/scene/DecorPicker";
import { NoIndex, SEO } from "@/components/SEO";
import { SeriesCard } from "@/components/series/SeriesCard";
import { useLanguage } from "@/contexts/useLanguageHook";
import { getAssortmentGroupForSeries } from "@/data/catalogueConfig";
import { furnitureTypes, typeById, typeOfSubcategory } from "@/data/furnitureTypes";
import { getSeriesProfile } from "@/data/seriesProfiles";
import { useDiscounts, useProducts } from "@/hooks/useCatalog";
import { usePlural } from "@/hooks/usePlural";
import { useSeries } from "@/hooks/useSeries";
import { useSeriesColumns } from "@/hooks/useSeriesColumns";
import {
  activeVariants,
  applyDiscount,
  discountFor,
  localized,
  priceRange,
  productArticleSku,
  productName,
  productSizes,
} from "@/lib/catalog";
import { catalogHref } from "@/lib/catalogUrl";
import { useDecor } from "@/lib/decor";
import { formatPrice } from "@/lib/format";
import { lineupOf } from "@/lib/lineup";
import { seriesSeo } from "@/lib/seoModels";
import { seriesRows } from "@/lib/seriesFacts";
import { dimensionsOf } from "@/lib/shots";
import "@/components/series/series.css";

export default function CollectionDetail() {
  const { slug } = useParams();
  const { t, language } = useLanguage();
  const plural = usePlural();
  const decor = useDecor();
  const { data, isLoading, isError, refetch } = useProducts();
  const { discounts } = useDiscounts();
  const { series: allSeries, seriesBySlug, isLoading: seriesLoading } = useSeries();
  const [typeId, setTypeId] = useState("");
  const [asTable, setAsTable] = useState(false);
  const [asking, setAsking] = useState(false);
  const { ref, columns, room } = useSeriesColumns();

  const series = seriesBySlug(slug);
  const products = useMemo(
    () => (data?.products ?? []).filter((p) => series && p.collections?.includes(series.id)),
    [data, series]
  );
  const pieces = useMemo(() => lineupOf(products, 40), [products]);
  const types = useMemo(
    () =>
      furnitureTypes
        .map((type) => ({
          id: type.id,
          count: products.filter((p) => type.subcategories.includes(p.subcategory || "")).length,
        }))
        .filter((type) => type.count > 0),
    [products]
  );

  if (!series) {
    return (
      <Layout>
        {seriesLoading ? (
          <section className="mk-container series-list">
            <ProductGridSkeleton />
          </section>
        ) : (
          <>
            <NoIndex />
            <PageHead title={t("collections.notFound")} path={[{ label: t("nav.series"), href: "/series" }]}>
              <p>
                <Link to="/series" className="mk-btn mk-btn--scene">
                  {t("collections.backToCollections")}
                </Link>
              </p>
            </PageHead>
          </>
        )}
      </Layout>
    );
  }

  const type = typeById(typeId);
  const shown = type ? products.filter((p) => type.subcategories.includes(p.subcategory || "")) : products;
  const profile = getSeriesProfile(series.slug);
  const forMeetings =
    getAssortmentGroupForSeries(series.slug) === "conference-reception" &&
    types.some((item) => item.id === "conference-tables");
  const related = (profile?.relatedSlugs ?? [])
    .map((id) => allSeries.find((s) => s.slug === id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s))
    .map((s) => ({ series: s, products: (data?.products ?? []).filter((p) => p.collections?.includes(s.id)) }))
    .filter((item) => item.products.length > 0);

  return (
    <Layout>
      <SEO {...seriesSeo(series, t, language)} />
      <PageHead
        title={series.name}
        text={series.description || localized(profile?.lead, language) || undefined}
        path={[{ label: t("nav.series"), href: "/series" }]}
      >
        <p className="series-head__facts">
          {profile && <span>{localized(profile.categoryLabel, language)}</span>}
          {products.length > 0 && <span>{plural("home.models", products.length)}</span>}
          {profile && (
            <Link to="#about" className="mk-link">
              {t("seriesPage.specifications")}
            </Link>
          )}
        </p>
        <div className="mk-row">
          <DecorPicker />
          <button type="button" className="mk-btn mk-btn--scene" onClick={() => setAsking(true)}>
            {t("seriesPage.requestSeriesQuote")}
          </button>
        </div>
      </PageHead>

      {series.photo && (
        <section className="mk-container series-row">
          <img src={series.photo} alt={series.name} className="series-card__photo" />
        </section>
      )}

      {pieces.length > 1 && (
        <section className="series-row">
          <Lineup pieces={pieces} label={t("home.seriesRail", { series: series.name })} />
        </section>
      )}

      <section id="products" className="mk-container series-models">
        <div className="series-models__head">
          <h2 className="mk-h2 mk-h2--small">{t("seriesPage.models")}</h2>
          <div className="mk-chips" role="group" aria-label={t("seriesPage.viewLabel")}>
            <button type="button" className="mk-chip" aria-pressed={!asTable} onClick={() => setAsTable(false)}>
              {t("seriesPage.viewCards")}
            </button>
            <button type="button" className="mk-chip" aria-pressed={asTable} onClick={() => setAsTable(true)}>
              {t("seriesPage.viewTable")}
            </button>
          </div>
        </div>

        {types.length > 1 && (
          <div className="mk-chips" role="group" aria-label={t("catalog.typesLabel")}>
            <button type="button" className="mk-chip" aria-pressed={!type} onClick={() => setTypeId("")}>
              {t("catalog.allTypes")}
            </button>
            {types.map((item) => (
              <button
                key={item.id}
                type="button"
                className="mk-chip"
                aria-pressed={typeId === item.id}
                onClick={() => setTypeId(item.id)}
              >
                {t(`furnitureTypes.${item.id}`)} <span className="mk-num">{item.count}</span>
              </button>
            ))}
          </div>
        )}

        {isLoading ? (
          <ProductGridSkeleton />
        ) : isError ? (
          <CatalogError onRetry={() => refetch()} />
        ) : shown.length === 0 ? (
          <CatalogEmpty />
        ) : asTable ? (
          <ScrollArea label={t("product.allSizes")} className="mk-table-wrap" style={{ marginTop: 28 }}>
            <table className="mk-table">
              <thead>
                <tr>
                  <th scope="col">{t("seriesPage.tableModel")}</th>
                  <th scope="col">{t("seriesPage.tableType")}</th>
                  <th scope="col">{t("seriesPage.tableSku")}</th>
                  <th scope="col">{t("seriesPage.tableSize")}</th>
                  <th scope="col">{t("seriesPage.tablePrice")}</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((p) => {
                  const [first] = activeVariants(p);
                  const size = dimensionsOf(p, first?.size);
                  const more = productSizes(p).length - 1;
                  const { min, max } = priceRange(p);
                  const price = formatPrice(
                    applyDiscount(min, discountFor(p._id, discounts)?.percentage),
                    language
                  );
                  const pType = typeOfSubcategory(p.subcategory);
                  return (
                    <tr key={p._id || p.slug}>
                      <th scope="row">
                        <Link to={`/product/${p.slug}`} className="mk-link">
                          {productName(p, language)}
                        </Link>
                      </th>
                      <td>{pType ? t(`furnitureTypes.${pType.id}`) : "—"}</td>
                      <td className="mk-num" style={{ fontStretch: "75%" }}>
                        {productArticleSku(p, first)}
                      </td>
                      <td>
                        <span className="mk-num">
                          {size ? `${size.width} × ${size.depth} × ${size.height}` : "—"}
                        </span>
                        {more > 0 && ` ${plural("card.moreSizes", more)}`}
                      </td>
                      <td>
                        {min <= 0
                          ? t("common.priceOnRequest")
                          : max > min
                            ? t("common.priceFrom", { price })
                            : price}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </ScrollArea>
        ) : (
          <ModelGrid products={shown} discounts={discounts} />
        )}
      </section>

      {forMeetings && <MeetingTables />}

      {profile && (
        <section id="about" className="mk-container series-about">
          {profile.about.length > 0 && (
            <div>
              <h2 className="mk-h2 mk-h2--small">{t("seriesPage.about")}</h2>
              {profile.about.map((paragraph) => (
                <p key={paragraph.ru} className="series-about__text">
                  {localized(paragraph, language)}
                </p>
              ))}
            </div>
          )}
          <div>
            <h2 className="mk-h2 mk-h2--small">{t("seriesPage.specifications")}</h2>
            <table className="mk-table">
              <tbody>
                {seriesRows(profile, t, language).map(([label, value]) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    <td>{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="mk-container series-related">
          <div className="mk-section__head">
            <h2 className="mk-h2 mk-h2--small">{t("seriesPage.relatedSeries")}</h2>
            <Link to="/series" className="mk-link">
              {t("nav.allSeries")}
            </Link>
          </div>
          <div
            ref={ref}
            className="series-grid"
            style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
          >
            {related.map((item) => (
              <SeriesCard key={item.series.id} series={item.series} products={item.products} room={room} scale={0.085} />
            ))}
          </div>
        </section>
      )}

      <OrderRequestModal
        isOpen={asking}
        onClose={() => setAsking(false)}
        contextSummary={`${t("common.series")} ${series.name}, ${t(`decor.${decor.id}`)}. ${window.location.origin}${catalogHref({ series: series.id })}`}
      />
    </Layout>
  );
}
