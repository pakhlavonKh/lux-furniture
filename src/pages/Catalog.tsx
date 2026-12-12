// src/pages/Catalog.tsx — Unified storefront home (/): product types at top, series strip, full browsable product grid, and concise manufacturer info.
import { useMemo, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowRight, Check, ChevronDown, ChevronLeft, ChevronRight, Grid, Layers, Phone, X } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { CustomSelect } from "@/components/common/CustomSelect";
import { Discounts } from "@/components/home/Discounts";
import { News } from "@/components/home/News";
import { ProductCard } from "@/components/catalog/ProductCard";
import { ProductImage } from "@/components/catalog/ProductImage";
import { RecentlyViewedSection } from "@/components/catalog/RecentlyViewedSection";
import { OrderRequestForm } from "@/components/common/OrderRequestForm";
import {
  CatalogEmpty,
  CatalogError,
  ProductGridSkeleton,
} from "@/components/catalog/CatalogStates";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useDiscounts, useProducts } from "@/hooks/useCatalog";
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
import { PRODUCTION_CAPABILITIES } from "@/data/mockFrontendData";
import { PRODUCT_TYPE_COVERS, SITE_MEDIA } from "@/data/seriesMedia";
import {
  collectionCover,
  collections,
  discountFor,
  getCollectionMeta,
  isPriceOnRequest,
  localized,
  productArticleSku,
  productName,
  productSeries,
} from "@/lib/catalog";
import { SHOP_PHONE, SHOP_PHONE_LABEL, SITE_URL } from "@/lib/site";
import { cn } from "@/lib/utils";
import "@/components/catalog/catalog.css";
import "./catalog-page.css";

const PAGE_SIZE = 24;
type ViewMode = "series" | "all";

export default function Catalog() {
  const { t, language } = useLanguage();
  const { slug: routeCategory } = useParams<{ slug?: string }>();
  const { data, isLoading, isError, refetch, isFetching } = useProducts();
  const { discounts } = useDiscounts();
  const [params, setParams] = useSearchParams();
  const typesRailRef = useRef<HTMLDivElement>(null);

  const assortmentParam = (params.get("group") || routeCategory || "") as AssortmentGroupId | "";
  const roomParam = (params.get("room") || "") as RoomUseCaseId | "";
  const typeParam = params.get("type") || "";
  const seriesParam = params.get("series") || "";
  const discountedParam = params.get("discounted") === "1";
  const query = params.get("q") || "";
  const pages = Math.max(1, Number.parseInt(params.get("page") || "1", 10) || 1);
  const explicitView = params.get("view") as ViewMode | null;

  const legacyCategoryFilter =
    routeCategory && !ASSORTMENT_GROUPS.some((g) => g.id === routeCategory) ? routeCategory : "";
  const activeGroup = ASSORTMENT_GROUPS.some((g) => g.id === assortmentParam) ? assortmentParam : "";

  const viewMode: ViewMode = explicitView === "series" ? "series" : "all";

  const [expandedSeries, setExpandedSeries] = useState<Record<string, boolean>>({});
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

  const clearAllFilters = () => {
    const next = new URLSearchParams();
    next.set("lang", language);
    setParams(next, { replace: true, preventScrollReset: true });
  };

  const activeRoomConfig = useMemo(() => ROOM_USE_CASES.find((r) => r.id === roomParam), [roomParam]);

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
      if (discountedParam && (isPriceOnRequest(p) || !discountFor(p._id, discounts))) return false;

      if (needle) {
        const nameMatch = productName(p, language).toLowerCase().includes(needle);
        const seriesMatch = (p.collections || []).some((c) => c.toLowerCase().includes(needle));
        const skuMatch = productArticleSku(p).toLowerCase().includes(needle);
        if (!nameMatch && !seriesMatch && !skuMatch) return false;
      }

      return true;
    });
  }, [
    products,
    activeGroup,
    legacyCategoryFilter,
    activeRoomConfig,
    typeParam,
    seriesParam,
    discountedParam,
    discounts,
    query,
    language,
  ]);

  const countsBySeries = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of products) {
      for (const s of p.collections ?? []) map.set(s, (map.get(s) || 0) + 1);
    }
    return map;
  }, [products]);

  const seriesWithPhotos = useMemo(
    () => collections.filter((c) => Boolean(collectionCover(c.slug))),
    []
  );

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
  const hasFilters = Boolean(
    activeGroup || legacyCategoryFilter || roomParam || typeParam || seriesParam || discountedParam || query
  );
  const currentAssortment = activeGroup ? getAssortmentConfig(activeGroup) : null;

  const scrollTypes = (dir: number) => {
    typesRailRef.current?.scrollBy({ left: dir * 320, behavior: "smooth" });
  };

  return (
    <Layout>
      <SEO
        title={t("catalog.seo.title")}
        description={t("catalog.seo.description")}
        url={`${SITE_URL}${routeCategory ? `/category/${routeCategory}` : "/"}`}
      />

      <div className="catalog-page mk-container">
        {routeCategory && (
          <nav className="pbreadcrumb" aria-label="breadcrumb">
            <Link to="/">{t("breadcrumb.catalog")}</Link>
            <span aria-hidden="true">/</span>
            <span>{currentAssortment ? localized(currentAssortment.name, language) : routeCategory}</span>
          </nav>
        )}

        {/* 1. Product Types Shelf (top of main page, Mhome/Woodline inspired) */}
        <section className="ik-shelf" aria-labelledby="types-heading">
          <div className="ik-shelf__head">
            <div className="ik-shelf__title-row">
              <h2 id="types-heading" className="ik-shelf__title">{t("catalog.productTypeLabel")}</h2>
              {typeParam && (
                <button type="button" className="ik-shelf__action" onClick={() => update({ type: null })}>
                  {t("catalog.allTypes")}
                </button>
              )}
            </div>
            <div className="ik-rail-arrows">
              <button type="button" className="ik-arrow-btn" onClick={() => scrollTypes(-1)} aria-label={t("product.prevPhoto")}>
                <ChevronLeft size={16} aria-hidden="true" />
              </button>
              <button type="button" className="ik-arrow-btn" onClick={() => scrollTypes(1)} aria-label={t("product.nextPhoto")}>
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div ref={typesRailRef} className="ik-type-rail" role="group" aria-label={t("catalog.productTypeLabel")}>
            {PRODUCT_TYPE_GROUPS.map((pt) => {
              const active = typeParam === pt.id;
              return (
                <button
                  key={pt.id}
                  type="button"
                  className={cn("ik-type-tile", active && "is-active")}
                  onClick={() => update({ type: active ? null : pt.id })}
                >
                  <div className="ik-type-tile__img">
                    <img src={PRODUCT_TYPE_COVERS[pt.id]} alt="" loading="lazy" />
                  </div>
                  <span className="ik-type-tile__label">{localized(pt.name, language)}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 2. Furniture Series Shelf (remains a main navigation avenue) */}
        <section className="ik-shelf" aria-labelledby="series-shelf-heading">
          <div className="ik-shelf__head">
            <div className="ik-shelf__title-row">
              <h2 id="series-shelf-heading" className="ik-shelf__title">{t("navigation.series")}</h2>
              <Link to="/series" className="ik-shelf__action">
                {t("home.sections.allSeriesLink")} →
              </Link>
            </div>
          </div>

          <div className="ik-series-rail">
            {seriesWithPhotos.map((c) => {
              const name = t(c.nameKey);
              const count = countsBySeries.get(c.id);
              return (
                <Link key={c.id} to={`/series/${c.slug}`} className="ik-series-tile">
                  <div className="ik-series-tile__media">
                    <ProductImage src={collectionCover(c.slug)} alt={name} label={name} />
                  </div>
                  <span className="ik-series-tile__name">{name}</span>
                  {count !== undefined && (
                    <span className="ik-series-tile__count">{t("collections.productsCount", { count })}</span>
                  )}
                </Link>
              );
            })}
          </div>
        </section>

        {/* 3. Discounted Products Shelf right after Series */}
        <Discounts
          onShowAll={() => {
            update({ discounted: "1" });
            document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth" });
          }}
        />
        <News />

        {/* 3. Main Products Grid — All Models default & on left */}
        <section id="catalogue" className="ik-products-section">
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

          {/* Assortment Group Tabs + Compact Custom Dropdowns */}
          <div className="ik-filter-bar">
            <nav className="chips" aria-label={t("catalog.assortmentLabel")}>
              <button
                type="button"
                className={cn("chip", !activeGroup && !legacyCategoryFilter && "chip--active")}
                onClick={() => update({ group: null })}
              >
                {t("catalog.all")}
              </button>
              {ASSORTMENT_GROUPS.map((group) => (
                <button
                  key={group.id}
                  type="button"
                  className={cn("chip", activeGroup === group.id && "chip--active")}
                  onClick={() => update({ group: activeGroup === group.id ? null : group.id })}
                >
                  {localized(group.shortName, language)}
                </button>
              ))}
            </nav>

            <div className="ik-filter-selects">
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

              {discountedParam && (
                <button
                  type="button"
                  className="chip chip--active"
                  onClick={() => update({ discounted: null })}
                  title={t("catalog.clearFilters")}
                >
                  {t("discounts.discountedProducts")}{" "}
                  <X size={13} style={{ display: "inline", marginLeft: 4 }} aria-hidden="true" />
                </button>
              )}

              {query && (
                <button
                  type="button"
                  className="chip chip--active"
                  onClick={() => update({ q: null })}
                  title={t("catalog.clearFilters")}
                >
                  {query} <X size={13} style={{ display: "inline", marginLeft: 4 }} aria-hidden="true" />
                </button>
              )}

              {hasFilters && (
                <button type="button" className="catalog-reset" onClick={clearAllFilters}>
                  {t("catalog.clearFilters")}
                </button>
              )}
            </div>
          </div>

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
      </div>

      <RecentlyViewedSection />

      {/* 4. Merged Showcase Factory, Delivery, Corporate & Showrooms Strip */}
      <section className="ik-info-band">
        <div className="mk-container">
          <div className="ik-factory">
            <div className="ik-factory__media">
              <img src={SITE_MEDIA.factory} alt={t("home.sections.productionTitle")} loading="lazy" />
            </div>

            <div className="ik-factory__body">
              <h2 className="mk-h2">{t("home.sections.productionTitle")}</h2>
              <p className="mk-lead">{t("home.sections.productionSubtitle")}</p>

              <ul className="ik-factory__list">
                {PRODUCTION_CAPABILITIES.map((cap) => (
                  <li key={cap.id}>
                    <Check size={16} aria-hidden="true" />
                    <div>
                      <strong>{localized(cap.title, language)}</strong>
                      <span> — {localized(cap.description, language)}</span>
                    </div>
                  </li>
                ))}
              </ul>

              <div>
                <Link to="/about" className="mk-btn mk-btn--outline">
                  {t("navigation.about")}
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          <div className="ik-summary-cols">
            <div className="ik-summary-col">
              <h3>{t("home.sections.deliveryRegionsTitle")}</h3>
              <p>{t("home.sections.deliverySubtitle")}</p>
              <Link to="/delivery" className="ik-summary-col__link">
                {t("navigation.delivery")} <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>

            <div className="ik-summary-col">
              <h3>{t("home.sections.corporateTitle")}</h3>
              <p>{t("home.sections.corporateText")}</p>
              <Link to="/corporate" className="ik-summary-col__link">
                {t("navigation.corporate")} <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>

            <div className="ik-summary-col">
              <h3>{t("home.sections.showroomsTitle")}</h3>
              <p>{t("footer.contacts.showroomsNote")}</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem 1.25rem", marginTop: "auto" }}>
                <Link to="/projects" className="ik-summary-col__link">
                  {t("home.sections.projectsTitle")} <ArrowRight size={14} aria-hidden="true" />
                </Link>
                <a href={`tel:${SHOP_PHONE}`} className="ik-summary-col__link">
                  <Phone size={14} aria-hidden="true" /> {SHOP_PHONE_LABEL}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mk-section mk-section--surface">
        <div className="mk-container mk-contact-grid">
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            <h2 className="mk-h2">{t("home.sections.contactTitle")}</h2>
            <p className="mk-lead">{t("home.sections.contactSubtitle")}</p>
            <div>
              <a href={`tel:${SHOP_PHONE}`} className="ik-phone-big">
                <Phone size={18} aria-hidden="true" />
                <span>{SHOP_PHONE_LABEL}</span>
              </a>
            </div>
            <p style={{ fontSize: "0.875rem", color: "var(--mk-ink-muted)" }}>
              {t("contact.hoursWeekdays")} · {t("contact.hoursSaturday")}
            </p>
          </div>

          <div className="mk-card">
            <OrderRequestForm compact />
          </div>
        </div>
      </section>
    </Layout>
  );
}
