// src/pages/Catalog.tsx — storefront home (/): a bento hero built on the brand teal, key facts,
// category tiles, rooms, series, discounts, then the catalogue (sidebar filters + card grid),
// "why us", production and the brand-teal request band.
// With any filter set (or on /category/:slug) the promo blocks hide and the page reads as a category page.
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Factory,
  Grid,
  Layers,
  Phone,
  ShieldCheck,
  Truck,
  X,
} from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { BrandGlyph } from "@/components/brand/BrandMark";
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
import { HERO_MEDIA, PRODUCT_TYPE_COVERS, ROOM_COVERS, SITE_MEDIA } from "@/data/seriesMedia";
import { demoPhotoFor } from "@/data/demoProductPhotos";
import { typeById } from "@/data/furnitureTypes";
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

/** Photo for a category tile: a clean product shot of that type, else the older type cover. */
const TYPE_TILE_SERIES: Record<string, string> = {
  desks: "alto",
  extensions: "genesis",
  pedestals: "alto",
  conference: "goliath",
  cabinets: "alto",
  wardrobes: "genesis",
  "coffee-tables": "alto",
  accessories: "genesis",
};

function typeTileImage(typeId: string, subcategoryIds: string[]): string | undefined {
  return demoPhotoFor(subcategoryIds[0], TYPE_TILE_SERIES[typeId]) || PRODUCT_TYPE_COVERS[typeId];
}

const STATS = ["since", "series", "regions", "warranty"] as const;

const WHY_US = [
  { key: "production", Icon: Factory },
  { key: "warranty", Icon: ShieldCheck },
  { key: "payment", Icon: CreditCard },
  { key: "delivery", Icon: Truck },
] as const;

export default function Catalog() {
  const { t, language } = useLanguage();
  const { slug: routeCategory } = useParams<{ slug?: string }>();
  const location = useLocation();
  const { data, isLoading, isError, refetch, isFetching } = useProducts();
  const { discounts } = useDiscounts();
  const [params, setParams] = useSearchParams();
  const typesRailRef = useRef<HTMLDivElement>(null);
  const seriesRailRef = useRef<HTMLDivElement>(null);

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

  const scrollToCatalogue = () => {
    window.requestAnimationFrame(() =>
      document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth", block: "start" })
    );
  };

  // Links like "/?discounted=1#catalogue" (header pills, footer) land on the grid.
  useEffect(() => {
    if (location.hash === "#catalogue") scrollToCatalogue();
  }, [location.hash, location.search]);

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

  /** Filter from a promo block (tile, room) and bring the grid into view. */
  const browse = (changes: Record<string, string | null>) => {
    update(changes);
    scrollToCatalogue();
  };

  const clearAllFilters = () => {
    const next = new URLSearchParams();
    next.set("lang", language);
    setParams(next, { replace: true, preventScrollReset: true });
  };

  const activeRoomConfig = useMemo(() => ROOM_USE_CASES.find((r) => r.id === roomParam), [roomParam]);
  const activeTypeConfig = useMemo(() => PRODUCT_TYPE_GROUPS.find((pt) => pt.id === typeParam), [typeParam]);
  // The header catalog menu links to its own furniture types (src/data/furnitureTypes.ts),
  // whose ids partly differ from the tiles above (e.g. "document-cabinets"): accept those too.
  const menuType = useMemo(() => (activeTypeConfig ? undefined : typeById(typeParam)), [activeTypeConfig, typeParam]);

  const filtered = useMemo(() => {
    const needle = query.toLowerCase();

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

      if (activeTypeConfig && !activeTypeConfig.subcategoryIds.includes(p.subcategory || "")) return false;
      if (menuType && !menuType.subcategories.includes(p.subcategory || "")) return false;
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
    activeTypeConfig,
    menuType,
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
  const isLanding = !hasFilters && !routeCategory;
  const currentAssortment = activeGroup ? getAssortmentConfig(activeGroup) : null;

  const pageTitle = activeTypeConfig
    ? localized(activeTypeConfig.name, language)
    : menuType
      ? t(`furnitureTypes.${menuType.id}`)
      : activeRoomConfig
        ? localized(activeRoomConfig.name, language)
        : currentAssortment
          ? localized(currentAssortment.name, language)
          : discountedParam
            ? t("discounts.discountedProducts")
            : t("catalog.title");

  const scrollRail = (ref: React.RefObject<HTMLDivElement>, dir: number) => {
    ref.current?.scrollBy({ left: dir * 320, behavior: "smooth" });
  };

  return (
    <Layout>
      <SEO
        title={t("catalog.seo.title")}
        description={t("catalog.seo.description")}
        url={`${SITE_URL}${routeCategory ? `/category/${routeCategory}` : "/"}`}
      />

      <div className="catalog-page">
        {isLanding && (
          <>
            {/* 1. Bento hero: a large photo banner, the brand-teal tile with the logo glyph and the series tile */}
            <section className="mk-container mh-hero">
              <Link to="/?room=executive-cabinet#catalogue" className="mh-hero__card mh-hero__card--main">
                <img src={HERO_MEDIA.executive} alt="" className="mh-hero__img" />
                <div className="mh-hero__content">
                  <span className="mh-hero__eyebrow">{t("mh.hero.eyebrow")}</span>
                  <h2 className="mh-hero__title">{t("mh.hero.a.title")}</h2>
                  <p className="mh-hero__text">{t("mh.hero.a.text")}</p>
                  <span className="mh-hero__cta">
                    {t("mh.hero.a.cta")} <ArrowRight size={17} aria-hidden="true" />
                  </span>
                </div>
              </Link>

              <a
                href="#catalogue"
                className="mh-hero__card mh-hero__card--brand"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToCatalogue();
                }}
              >
                <BrandGlyph className="mh-hero__glyph" />
                <div className="mh-hero__content">
                  <span className="mh-hero__eyebrow">{t("mh.hero.eyebrowB")}</span>
                  <h2 className="mh-hero__title mh-hero__title--sm">{t("mh.hero.b.title")}</h2>
                  <p className="mh-hero__text">{t("mh.hero.b.text")}</p>
                  <span className="mh-hero__link">
                    {t("mh.hero.b.cta")}
                    <span className="mh-hero__go" aria-hidden="true">
                      <ArrowRight size={16} />
                    </span>
                  </span>
                </div>
              </a>

              <Link to="/series" className="mh-hero__card mh-hero__card--photo">
                <img src={HERO_MEDIA.openSpace} alt="" className="mh-hero__img" />
                <div className="mh-hero__content">
                  <h3 className="mh-hero__title mh-hero__title--sm">{t("mh.heroC.title")}</h3>
                  <p className="mh-hero__text">{t("mh.heroC.text")}</p>
                  <span className="mh-hero__link">
                    {t("mh.heroC.cta")}
                    <span className="mh-hero__go" aria-hidden="true">
                      <ArrowRight size={16} />
                    </span>
                  </span>
                </div>
              </Link>
            </section>

            {/* Key facts */}
            <section className="mk-container mh-stats">
              <dl className="mh-stats__grid">
                {STATS.map((key) => (
                  <div key={key} className="mh-stats__item">
                    <dt className="mh-stats__label">{t(`mh.stats.${key}.label`)}</dt>
                    <dd className="mh-stats__value">{t(`mh.stats.${key}.value`)}</dd>
                  </div>
                ))}
              </dl>
            </section>

            {/* 2. Category tiles */}
            <section className="mk-container ik-shelf" aria-labelledby="types-heading">
              <div className="ik-shelf__head">
                <div className="ik-shelf__heading">
                  <p className="mk-kicker">{t("mh.kicker.types")}</p>
                  <h2 id="types-heading" className="ik-shelf__title">
                    {t("catalog.productTypeLabel")}
                  </h2>
                </div>
                <div className="ik-rail-arrows">
                  <button
                    type="button"
                    className="ik-arrow-btn"
                    onClick={() => scrollRail(typesRailRef, -1)}
                    aria-label={t("mh.rail.prev")}
                  >
                    <ChevronLeft size={18} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="ik-arrow-btn"
                    onClick={() => scrollRail(typesRailRef, 1)}
                    aria-label={t("mh.rail.next")}
                  >
                    <ChevronRight size={18} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div ref={typesRailRef} className="ik-type-rail" role="group" aria-label={t("catalog.productTypeLabel")}>
                {PRODUCT_TYPE_GROUPS.map((pt) => (
                  <button
                    key={pt.id}
                    type="button"
                    className={cn("ik-type-tile", typeParam === pt.id && "is-active")}
                    onClick={() => browse({ type: pt.id })}
                  >
                    <span className="ik-type-tile__img">
                      <img src={typeTileImage(pt.id, pt.subcategoryIds)} alt="" loading="lazy" />
                    </span>
                    <span className="ik-type-tile__label">{localized(pt.name, language)}</span>
                  </button>
                ))}
              </div>
            </section>

            {/* 3. Rooms */}
            <section className="mk-container ik-shelf" aria-labelledby="rooms-heading">
              <div className="ik-shelf__head">
                <div className="ik-shelf__heading">
                  <p className="mk-kicker">{t("mh.kicker.rooms")}</p>
                  <h2 id="rooms-heading" className="ik-shelf__title">
                    {t("mh.rooms.title")}
                  </h2>
                </div>
              </div>
              <div className="mh-rooms">
                {ROOM_USE_CASES.map((room) => (
                  <button
                    key={room.id}
                    type="button"
                    className="mh-room"
                    onClick={() => browse({ room: room.id })}
                  >
                    <img src={ROOM_COVERS[room.id]} alt="" loading="lazy" className="mh-room__img" />
                    <span className="mh-room__label">
                      {localized(room.name, language)}
                      <span className="mh-room__go" aria-hidden="true">
                        <ArrowRight size={15} />
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </section>

            {/* 4. Series as promo cards */}
            <section className="mk-container ik-shelf" aria-labelledby="series-shelf-heading">
              <div className="ik-shelf__head">
                <div className="ik-shelf__heading">
                  <p className="mk-kicker">{t("mh.kicker.series")}</p>
                  <div className="ik-shelf__title-row">
                    <h2 id="series-shelf-heading" className="ik-shelf__title">
                      {t("navigation.series")}
                    </h2>
                    <Link to="/series" className="ik-shelf__action">
                      {t("home.sections.allSeriesLink")} <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
                <div className="ik-rail-arrows">
                  <button
                    type="button"
                    className="ik-arrow-btn"
                    onClick={() => scrollRail(seriesRailRef, -1)}
                    aria-label={t("mh.rail.prev")}
                  >
                    <ChevronLeft size={18} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="ik-arrow-btn"
                    onClick={() => scrollRail(seriesRailRef, 1)}
                    aria-label={t("mh.rail.next")}
                  >
                    <ChevronRight size={18} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div ref={seriesRailRef} className="ik-series-rail">
                {seriesWithPhotos.map((c) => {
                  const name = t(c.nameKey);
                  const count = countsBySeries.get(c.id);
                  const profile = getSeriesProfile(c.id);
                  return (
                    <Link key={c.id} to={`/series/${c.slug}`} className="ik-series-tile">
                      <ProductImage src={collectionCover(c.slug)} alt={name} label={name} className="ik-series-tile__img" />
                      <span className="ik-series-tile__shade" aria-hidden="true" />
                      <span className="ik-series-tile__text">
                        <span className="ik-series-tile__name">{name}</span>
                        {profile && (
                          <span className="ik-series-tile__sub">{localized(profile.categoryLabel, language)}</span>
                        )}
                      </span>
                      {count !== undefined && (
                        <span className="ik-series-tile__count">
                          {t("collections.productsCount", { count })}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {/* 5. Discounted products (always visible on the home page, empty state included) */}
        {isLanding && (
          <div className="mk-container">
            <Discounts onShowAll={() => browse({ discounted: "1" })} />
            <News />
          </div>
        )}

        {/* 6. Catalogue: sidebar filters + grid */}
        <section id="catalogue" className="mk-container ik-products-section">
          {!isLanding && (
            <nav className="pbreadcrumb" aria-label="breadcrumb">
              <Link to="/">{t("breadcrumb.home")}</Link>
              <ChevronRight size={13} aria-hidden="true" />
              <button type="button" className="pbreadcrumb__btn" onClick={clearAllFilters}>
                {t("breadcrumb.catalog")}
              </button>
              {pageTitle !== t("catalog.title") && (
                <>
                  <ChevronRight size={13} aria-hidden="true" />
                  <span>{pageTitle}</span>
                </>
              )}
            </nav>
          )}

          <header className="catalog-page__head">
            <div className="ik-shelf__heading">
              {isLanding && <p className="mk-kicker">{t("mh.kicker.catalogue")}</p>}
              <h1 className="catalog-page__title">{pageTitle}</h1>
            </div>

            <div className="catalog-page__controls-right">
              {!isLoading && !isError && (
                <span className="catalog-page__count">
                  {t("catalog.productsCount", { count: filtered.length })}
                </span>
              )}

              <div className="catalog-view-switch" role="group" aria-label={t("mh.viewMode")}>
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

          <div className="mh-catalog">
            <aside className="mh-filters" aria-label={t("catalog.assortmentLabel")}>
              <div className="mh-filter">
                <p className="mh-filter__title">{t("mh.filters.purpose")}</p>
                <div className="chips mh-filter__options" role="group" aria-label={t("catalog.assortmentLabel")}>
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
                </div>
              </div>

              <div className="mh-filter mh-filter--types">
                <p className="mh-filter__title">{t("catalog.productTypeLabel")}</p>
                <div className="mh-radios">
                  <label className="mh-radio">
                    <input
                      type="radio"
                      name="product-type"
                      checked={!typeParam}
                      onChange={() => update({ type: null })}
                    />
                    <span>{t("catalog.allTypes")}</span>
                  </label>
                  {PRODUCT_TYPE_GROUPS.map((pt) => (
                    <label key={pt.id} className="mh-radio">
                      <input
                        type="radio"
                        name="product-type"
                        checked={typeParam === pt.id}
                        onChange={() => update({ type: pt.id })}
                      />
                      <span>{localized(pt.name, language)}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="mh-filter">
                <p className="mh-filter__title">{t("common.series")}</p>
                <CustomSelect
                  variant="pill"
                  value={seriesParam}
                  onChange={(val) => update({ series: val || null })}
                  ariaLabel={t("common.series")}
                  options={[
                    { value: "", label: t("catalog.all") },
                    ...seriesOptions.map((c) => ({ value: c.id, label: t(c.nameKey) })),
                  ]}
                />
              </div>

              <div className="mh-filter">
                <p className="mh-filter__title">{t("mh.rooms.short")}</p>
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
              </div>

              {(discountedParam || query || hasFilters) && (
                <div className="mh-filter mh-filter--active">
                  {discountedParam && (
                    <button
                      type="button"
                      className="chip chip--active"
                      onClick={() => update({ discounted: null })}
                      title={t("catalog.clearFilters")}
                    >
                      {t("discounts.discountedProducts")} <X size={13} aria-hidden="true" />
                    </button>
                  )}
                  {query && (
                    <button
                      type="button"
                      className="chip chip--active"
                      onClick={() => update({ q: null })}
                      title={t("catalog.clearFilters")}
                    >
                      {query} <X size={13} aria-hidden="true" />
                    </button>
                  )}
                  {hasFilters && (
                    <button type="button" className="catalog-reset" onClick={clearAllFilters}>
                      {t("catalog.clearFilters")}
                    </button>
                  )}
                </div>
              )}
            </aside>

            <div className="mh-catalog__main">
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
                    const headItems = group.items.slice(0, 3);
                    const extraItems = group.items.slice(3);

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

                        <div className="pgrid">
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
                                <div className="pgrid ik-expand-grid">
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
                  <div className={cn("pgrid", isFetching && "is-refreshing")}>
                    {visible.map((product, index) => (
                      <div key={product._id || product.slug} className="ik-card-reveal">
                        <ProductCard product={product} discounts={discounts} priority={index < 6} />
                      </div>
                    ))}
                  </div>

                  {visible.length < filtered.length && (
                    <div className="catalog-more">
                      <button
                        type="button"
                        className="mk-btn mk-btn--primary catalog-more__btn"
                        onClick={() => update({ page: String(pages + 1) }, false)}
                      >
                        {t("catalog.showProducts")} ({visible.length} / {filtered.length})
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </section>
      </div>

      <RecentlyViewedSection />

      {/* 7. Why choose us */}
      <section className="mk-container mh-why" aria-labelledby="why-heading">
        <div className="ik-shelf__heading mh-why__head">
          <p className="mk-kicker">{t("mh.kicker.why")}</p>
          <h2 id="why-heading" className="ik-shelf__title">
            {t("mh.why.title")}
          </h2>
        </div>
        <div className="mh-why__grid">
          {WHY_US.map(({ key, Icon }) => (
            <div key={key} className="mh-why__card">
              <span className="mh-why__icon" aria-hidden="true">
                <Icon size={22} />
              </span>
              <h3 className="mh-why__title">{t(`mh.why.${key}.title`)}</h3>
              <p className="mh-why__text">{t(`mh.why.${key}.text`)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 8. Production, delivery, corporate and showrooms */}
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
                <Link to="/about" className="mk-btn mk-btn--primary">
                  {t("navigation.about")}
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          <div className="ik-summary-cols">
            <div className="ik-summary-col">
              <h3>{t("home.sections.deliveryRegionsTitle")}</h3>
              <p>{t("mh.deliveryText")}</p>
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
              <div className="ik-summary-col__links">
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

      {/* 9. Request form on the brand-teal band */}
      <section className="mk-container mh-request-wrap" aria-labelledby="request-heading">
        <div className="mh-request">
          <BrandGlyph className="mh-request__glyph" />
          <div className="mh-request__intro">
            <p className="mk-kicker mh-request__kicker">{t("mh.kicker.request")}</p>
            <h2 id="request-heading" className="mk-h2">
              {t("home.sections.contactTitle")}
            </h2>
            <p className="mh-request__lead">{t("home.sections.contactSubtitle")}</p>
            <a href={`tel:${SHOP_PHONE}`} className="mh-request__phone">
              <span className="mh-request__phone-icon" aria-hidden="true">
                <Phone size={18} />
              </span>
              <span>{SHOP_PHONE_LABEL}</span>
            </a>
            <p className="mh-request__hours">
              {t("contact.hoursWeekdays")} · {t("contact.hoursSaturday")}
            </p>
          </div>

          <div className="mk-card mh-request__form">
            <OrderRequestForm />
          </div>
        </div>
      </section>
    </Layout>
  );
}
