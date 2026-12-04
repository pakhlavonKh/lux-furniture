// src/pages/Catalog.tsx — storefront home (/): simple IKEA-inspired visual categories + original Manaku filter bar.
import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowRight, ChevronDown, Grid, Layers, Search, X } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { CustomSelect } from "@/components/common/CustomSelect";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useDiscounts, useProducts } from "@/hooks/useCatalog";
import { ProductCard } from "@/components/catalog/ProductCard";
import { RecentlyViewedSection } from "@/components/catalog/RecentlyViewedSection";
import {
  CatalogEmpty,
  CatalogError,
  ProductGridSkeleton,
} from "@/components/catalog/CatalogStates";
import {
  ASSORTMENT_GROUPS,
  PRODUCT_TYPE_GROUPS,
  ROOM_USE_CASES,
  getAssortmentConfig,
  getAssortmentGroupForProduct,
  getSeriesProfile,
  type AssortmentGroupId,
  type RoomUseCaseId,
} from "@/data/catalogueConfig";
import { SERIES_COVERS, SITE_MEDIA } from "@/data/seriesMedia";
import {
  collectionCover,
  collections,
  getCollectionMeta,
  localized,
  productArticleSku,
  productName,
  productSeries,
} from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";
import { cn } from "@/lib/utils";
import "@/components/catalog/catalog.css";
import "./catalog-page.css";

const PAGE_SIZE = 24;
type ViewMode = "series" | "all";

const CATEGORY_THUMBNAILS: Record<AssortmentGroupId, string> = {
  "management-office": SERIES_COVERS.alto,
  "staff-office": SERIES_COVERS["art-vision"],
  "conference-reception": SERIES_COVERS.negoziatore,
  "accessories-storage": SITE_MEDIA.storageCabinet,
  "home-living": SITE_MEDIA.heroHome,
};

export default function Catalog() {
  const { t, language } = useLanguage();
  const { slug: routeCategory } = useParams<{ slug?: string }>();
  const { data, isLoading, isError, refetch, isFetching } = useProducts();
  const { discounts } = useDiscounts();
  const [params, setParams] = useSearchParams();

  const assortmentParam = (params.get("group") || routeCategory || "") as AssortmentGroupId | "";
  const roomParam = (params.get("room") || "") as RoomUseCaseId | "";
  const typeParam = params.get("type") || "";
  const seriesParam = params.get("series") || "";
  const query = params.get("q") || "";
  const pages = Math.max(1, Number.parseInt(params.get("page") || "1", 10) || 1);
  const explicitView = params.get("view") as ViewMode | null;

  const legacyCategoryFilter =
    routeCategory && !ASSORTMENT_GROUPS.some((g) => g.id === routeCategory) ? routeCategory : "";
  const activeGroup = ASSORTMENT_GROUPS.some((g) => g.id === assortmentParam) ? assortmentParam : "";

  const viewMode: ViewMode = explicitView === "series" ? "series" : "all";

  const [search, setSearch] = useState(query);
  const [expandedSeries, setExpandedSeries] = useState<Record<string, boolean>>({});
  useEffect(() => setSearch(query), [query]);

  const products = useMemo(() => data?.products ?? [], [data]);

  const update = (changes: Record<string, string | null>, resetPage = true) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    if (resetPage) next.delete("page");
    next.delete("lang");
    next.set("lang", language);
    setParams(next, { replace: true, preventScrollReset: true });
  };

  useEffect(() => {
    const id = setTimeout(() => {
      if (search.trim() !== query) update({ q: search.trim() || null });
    }, 300);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const activeRoomConfig = useMemo(() => ROOM_USE_CASES.find((r) => r.id === roomParam), [roomParam]);

  const clearAllFilters = () => {
    setSearch("");
    const next = new URLSearchParams();
    next.set("lang", language);
    setParams(next, { replace: true, preventScrollReset: true });
  };

  const filtered = useMemo(() => {
    const needle = query.toLowerCase();
    const typeConfig = PRODUCT_TYPE_GROUPS.find((pt) => pt.id === typeParam);

    return products.filter((p) => {
      const pGroup = getAssortmentGroupForProduct(p);
      if (activeGroup && pGroup !== activeGroup) return false;

      if (legacyCategoryFilter) {
        if (legacyCategoryFilter === "storage") {
          if (
            p.subcategory !== "office-document-cabinets" &&
            p.subcategory !== "office-wardrobes" &&
            p.subcategory !== "office-credenzas"
          ) {
            return false;
          }
        } else if (legacyCategoryFilter === "accessories" || legacyCategoryFilter === "components") {
          if (
            p.subcategory !== "office-accessories" &&
            p.subcategory !== "office-screens" &&
            p.subcategory !== "home-accessories"
          ) {
            return false;
          }
        } else if (p.category !== legacyCategoryFilter && pGroup !== legacyCategoryFilter) {
          return false;
        }
      }

      if (activeRoomConfig) {
        const inRoomGroup = activeRoomConfig.assortmentIds?.includes(pGroup);
        const inRoomSub = activeRoomConfig.subcategoryIds?.includes(p.subcategory || "");
        if (!inRoomGroup && !inRoomSub) return false;
      }

      if (typeConfig && !typeConfig.subcategoryIds.includes(p.subcategory || "")) return false;
      if (seriesParam && !(p.collections || []).includes(seriesParam)) return false;

      if (needle) {
        const nameMatch = productName(p, language).toLowerCase().includes(needle);
        const seriesMatch = (p.collections || []).some((c) => c.toLowerCase().includes(needle));
        const skuMatch = productArticleSku(p).toLowerCase().includes(needle);
        if (!nameMatch && !seriesMatch && !skuMatch) return false;
      }

      return true;
    });
  }, [products, activeGroup, legacyCategoryFilter, activeRoomConfig, typeParam, seriesParam, query, language]);

  const availableTypes = useMemo(() => {
    const base = products.filter((p) => !activeGroup || getAssortmentGroupForProduct(p) === activeGroup);
    const subSet = new Set(base.map((p) => p.subcategory).filter(Boolean));
    return PRODUCT_TYPE_GROUPS.filter((pt) => pt.subcategoryIds.some((s) => subSet.has(s)));
  }, [products, activeGroup]);

  const seriesOptions = useMemo(() => {
    const used = new Set(products.flatMap((p) => p.collections || []));
    return collections.filter((c) => used.has(c.id));
  }, [products]);

  const groupedBySeries = useMemo(() => {
    const map = new Map<string, typeof filtered>();
    for (const p of filtered) {
      const s = productSeries(p) || "standalone";
      const list = map.get(s) || [];
      list.push(p);
      map.set(s, list);
    }

    const orderMap = new Map(collections.map((c, idx) => [c.id, idx]));
    return Array.from(map.entries())
      .map(([seriesId, items]) => {
        const meta = seriesId === "standalone" ? undefined : getCollectionMeta(seriesId);
        const profile = seriesId === "standalone" ? undefined : getSeriesProfile(seriesId);
        const cover = seriesId === "standalone" ? undefined : collectionCover(seriesId);
        return {
          seriesId,
          meta,
          profile,
          cover,
          items,
          order: orderMap.get(seriesId) ?? 9999,
        };
      })
      .sort((a, b) => Number(Boolean(b.cover)) - Number(Boolean(a.cover)) || a.order - b.order);
  }, [filtered]);

  const visible = filtered.slice(0, pages * PAGE_SIZE);
  const hasFilters = Boolean(activeGroup || legacyCategoryFilter || roomParam || typeParam || seriesParam || query);
  const currentAssortment = activeGroup ? getAssortmentConfig(activeGroup) : null;

  return (
    <Layout>
      <SEO
        title={t("catalog.seo.title")}
        description={t("catalog.seo.description")}
        url={`${SITE_URL}${routeCategory ? `/category/${routeCategory}` : "/"}`}
      />

      <section className="catalog-page mk-container">
        {routeCategory && (
          <nav className="pbreadcrumb" aria-label="breadcrumb">
            <Link to="/">{t("breadcrumb.catalog")}</Link>
            <span aria-hidden="true">/</span>
            <span>{currentAssortment ? localized(currentAssortment.name, language) : routeCategory}</span>
          </nav>
        )}

        <header className="catalog-page__head">
          <h1 className="catalog-page__title">
            {currentAssortment ? localized(currentAssortment.name, language) : t("catalog.title")}
          </h1>

          <div className="catalog-page__controls-right">
            {!isLoading && !isError && (
              <span className="catalog-page__count">
                {t("collections.productsCount", { count: filtered.length })}
              </span>
            )}

            <div className="catalog-view-switch" role="group" aria-label="View mode">
              <button
                type="button"
                className={cn("catalog-view-btn", viewMode === "all" && "is-active")}
                onClick={() => update({ view: null }, false)}
              >
                <Grid size={14} aria-hidden="true" />
                {t("catalog.viewAllModels")}
              </button>
              <button
                type="button"
                className={cn("catalog-view-btn", viewMode === "series" && "is-active")}
                onClick={() => update({ view: "series" }, false)}
              >
                <Layers size={14} aria-hidden="true" />
                {t("catalog.viewBySeries")}
              </button>
            </div>
          </div>
        </header>

        {/* Visual IKEA-style Assortment Tiles */}
        <nav className="ik-cats" aria-label={t("catalog.assortmentLabel")}>
          <button
            type="button"
            className={cn("ik-cat", !activeGroup && !legacyCategoryFilter && "is-active")}
            onClick={() => update({ group: null, type: null })}
          >
            <div className="ik-cat__thumb">
              <img src={SITE_MEDIA.heroOffice} alt="" loading="lazy" />
            </div>
            <span className="ik-cat__label">{t("catalog.all")}</span>
          </button>

          {ASSORTMENT_GROUPS.map((group) => (
            <button
              key={group.id}
              type="button"
              className={cn("ik-cat", activeGroup === group.id && "is-active")}
              onClick={() => update({ group: activeGroup === group.id ? null : group.id, type: null })}
            >
              <div className="ik-cat__thumb">
                <img src={CATEGORY_THUMBNAILS[group.id]} alt="" loading="lazy" />
              </div>
              <span className="ik-cat__label">{localized(group.shortName, language)}</span>
            </button>
          ))}
        </nav>

        {/* Single Clean Search & Filter Bar */}
        <div className="catalog-tools">
          <label className="catalog-search">
            <Search className="catalog-search__icon" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("header.search")}
              aria-label={t("header.search")}
            />
            {search && (
              <button
                type="button"
                className="catalog-search__clear"
                onClick={() => setSearch("")}
                aria-label={t("common.close")}
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </label>

          <CustomSelect
            variant="pill"
            value={seriesParam}
            onChange={(val) => update({ series: val || null })}
            ariaLabel={t("common.series")}
            options={[
              { value: "", label: `${t("common.series")}: ${t("catalog.all")}` },
              ...seriesOptions.map((c) => ({ value: c.id, label: t(c.nameKey) })),
            ]}
          />

          <CustomSelect
            variant="pill"
            value={roomParam}
            onChange={(val) => update({ room: val || null })}
            ariaLabel={t("catalog.roomLabel")}
            options={[
              { value: "", label: t("catalog.allRooms") },
              ...ROOM_USE_CASES.map((room) => ({
                value: room.id,
                label: localized(room.name, language),
              })),
            ]}
          />

          <CustomSelect
            variant="pill"
            value={typeParam}
            onChange={(val) => update({ type: val || null })}
            ariaLabel={t("catalog.productTypeLabel")}
            options={[
              { value: "", label: t("catalog.allTypes") },
              ...availableTypes.map((pt) => ({
                value: pt.id,
                label: localized(pt.name, language),
              })),
            ]}
          />

          {hasFilters && (
            <button type="button" className="catalog-reset" onClick={clearAllFilters}>
              {t("catalog.clearFilters")}
            </button>
          )}
        </div>

        {/* Results */}
        {isLoading ? (
          <ProductGridSkeleton />
        ) : isError ? (
          <CatalogError onRetry={() => refetch()} />
        ) : filtered.length === 0 ? (
          <CatalogEmpty>
            {hasFilters && (
              <button type="button" className="btn-ghost-luxury" onClick={clearAllFilters}>
                {t("catalog.clearFilters")}
              </button>
            )}
          </CatalogEmpty>
        ) : viewMode === "series" ? (
          <div className={cn("ik-series-list", isFetching && "is-refreshing")}>
            {groupedBySeries.map((group) => {
              const title = group.meta ? t(group.meta.nameKey) : t("footer.catalogSection.storage");
              const categorySub = group.profile ? localized(group.profile.categoryLabel, language) : "";
              const isExpanded = Boolean(expandedSeries[group.seriesId]);
              const headItems = group.items.slice(0, 4);
              const extraItems = group.items.slice(4);

              return (
                <section key={group.seriesId} className="ik-series-section">
                  <div className="ik-series-head">
                    <div>
                      <h2 className="ik-series-title">{title}</h2>
                      <p className="ik-series-meta">
                        {categorySub ? `${categorySub} · ` : ""}
                        {t("collections.productsCount", { count: group.items.length })}
                      </p>
                    </div>

                    {group.meta && (
                      <Link to={`/series/${group.meta.slug}`} className="ik-series-link">
                        <span>{t("catalog.openSeries")}</span>
                        <ArrowRight size={15} aria-hidden="true" />
                      </Link>
                    )}
                  </div>

                  <div className="pgrid pgrid--wide">
                    {headItems.map((product) => (
                      <ProductCard
                        key={product._id || product.slug}
                        product={product}
                        discounts={discounts}
                      />
                    ))}
                  </div>

                  {extraItems.length > 0 && (
                    <>
                      <div
                        className={cn("ik-expand-wrap", isExpanded && "is-open")}
                        aria-hidden={!isExpanded}
                      >
                        <div className="ik-expand-wrap__inner">
                          <div className="pgrid pgrid--wide ik-expand-grid">
                            {extraItems.map((product) => (
                              <ProductCard
                                key={product._id || product.slug}
                                product={product}
                                discounts={discounts}
                              />
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="ik-series-more">
                        <button
                          type="button"
                          className={cn("btn-ghost-luxury ik-expand-btn", isExpanded && "is-expanded")}
                          aria-expanded={isExpanded}
                          onClick={() =>
                            setExpandedSeries((prev) => ({
                              ...prev,
                              [group.seriesId]: !isExpanded,
                            }))
                          }
                        >
                          <span>
                            {isExpanded
                              ? t("seriesPage.collapse")
                              : t("catalog.expandMoreModels", { count: group.items.length })}
                          </span>
                          <ChevronDown size={15} className="ik-expand-btn__icon" aria-hidden="true" />
                        </button>
                      </div>
                    </>
                  )}
                </section>
              );
            })}
          </div>
        ) : (
          <>
            <div className={cn("pgrid pgrid--wide", isFetching && "is-refreshing")}>
              {visible.map((product, index) => (
                <div key={product._id || product.slug} className="ik-card-reveal">
                  <ProductCard
                    product={product}
                    discounts={discounts}
                    priority={index < 4}
                  />
                </div>
              ))}
            </div>

            {visible.length < filtered.length && (
              <div className="catalog-more">
                <button
                  type="button"
                  className="btn-ghost-luxury"
                  onClick={() => update({ page: String(pages + 1) }, false)}
                >
                  {t("catalog.showProducts")} ({visible.length} / {filtered.length})
                </button>
              </div>
            )}
          </>
        )}
      </section>

      <RecentlyViewedSection />
    </Layout>
  );
}
