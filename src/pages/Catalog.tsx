// src/pages/Catalog.tsx — the catalogue (/catalog, /category/<type or group>): a place the customer
// measures, types of furniture, and the models in one scale. Everything chosen is in the address.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { X } from "lucide-react";
import { toast } from "sonner";
import { CatalogEmpty, CatalogError, ProductGridSkeleton } from "@/components/catalog/CatalogStates";
import { MeetingTables } from "@/components/catalog/MeetingTables";
import { ModelGrid } from "@/components/catalog/ModelGrid";
import { RecentlyViewedSection } from "@/components/catalog/RecentlyViewedSection";
import { TypeBar } from "@/components/catalog/TypeBar";
import { WallTool } from "@/components/catalog/WallTool";
import { CustomSelect } from "@/components/common/CustomSelect";
import { OrderRequestModal } from "@/components/common/OrderRequestModal";
import { Layout } from "@/components/layout/Layout";
import { DecorPicker } from "@/components/scene/DecorPicker";
import { SEO } from "@/components/SEO";
import { useLanguage } from "@/contexts/useLanguageHook";
import {
  ASSORTMENT_GROUPS,
  getAssortmentGroupForProduct,
  ROOM_USE_CASES,
} from "@/data/catalogueConfig";
import { furnitureTypes, typeById, type FurnitureType } from "@/data/furnitureTypes";
import { useDiscounts, useProducts } from "@/hooks/useCatalog";
import { useElementWidth } from "@/hooks/useElementWidth";
import { useSeries } from "@/hooks/useSeries";
import type { ProductData } from "@/lib/api";
import { CABINET_KINDS, cabinetKind, type CabinetKind } from "@/lib/cabinetKinds";
import {
  activeVariants,
  categories,
  discountFor,
  isPriceOnRequest,
  localized,
  nameWithSeries,
  productName,
  productSeries,
} from "@/lib/catalog";
import { addToCart } from "@/lib/cart";
import { CATALOG_PATH, catalogHref, type CatalogFilters } from "@/lib/catalogUrl";
import { useDecor } from "@/lib/decor";
import { gridScale } from "@/lib/gridScale";
import { requestItem } from "@/lib/requestItem";
import { buildSearchIndex, searchProducts } from "@/lib/search";
import { categorySeo, pageSeo } from "@/lib/seo";
import { dimensionsOf, shotOf } from "@/lib/shots";
import { WALL_LIMITS, type WallPiece, type WallSize } from "@/lib/wall";
import NotFound from "./NotFound";
import "./catalog-page.css";

const PAGE_SIZE = 24;
const SERIES_ON_PAGE = 6;
const MODELS_OF_SERIES = 8;
/** The type tried on in the whole catalogue, and the series shown first. */
const SHOWN_FIRST = "document-cabinets";
const SERIES_SHOWN_FIRST = "alto";

/** Addresses that are neither a type of furniture nor an assortment group. */
const OTHER_CATEGORIES = new Set([...categories.map((c) => c.id), "storage", "components"]);
const STORAGE = ["office-document-cabinets", "office-wardrobes", "office-credenzas"];
const COMPONENTS = ["office-accessories", "office-screens", "home-accessories"];

function inOtherCategory(product: ProductData, category: string): boolean {
  if (category === "storage") return STORAGE.includes(product.subcategory ?? "");
  if (category === "components") return COMPONENTS.includes(product.subcategory ?? "");
  return product.category === category;
}

/** Every size and version of a model that has its own picture, ready to be put against the wall. */
function piecesOf(product: ProductData): WallPiece[] {
  const seen = new Set<string>();
  return activeVariants(product).flatMap((variant) => {
    const size = variant.size ?? "";
    const box = dimensionsOf(product, size);
    const key = `${size}|${shotOf(product.slug, size, variant.sku)?.id ?? ""}`;
    if (!box || key.endsWith("|") || seen.has(key)) return [];
    seen.add(key);
    return [{ slug: product.slug, sku: variant.sku, size, ...box }];
  });
}

/** A number of the address within its limits. */
function sizeParam(value: string | null, [min, max]: readonly [number, number]): number | undefined {
  const n = Number(value);
  return value && Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : undefined;
}

export default function Catalog() {
  const { t, language } = useLanguage();
  const { slug: routeCategory } = useParams<{ slug?: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { data, isLoading, isError, refetch } = useProducts();
  const { discounts } = useDiscounts();
  const { series: allSeries, seriesBySlug } = useSeries();
  const decor = useDecor();
  const [askOwn, setAskOwn] = useState(false);

  // ---------- what is asked for in the address ----------
  const routeType = typeById(routeCategory);
  const routeGroup = ASSORTMENT_GROUPS.find((g) => g.id === routeCategory)?.id;
  const otherCategory = routeCategory && !routeType && !routeGroup ? routeCategory : "";

  const type = typeById(params.get("type")) ?? routeType;
  const group = ASSORTMENT_GROUPS.find((g) => g.id === (params.get("group") || routeGroup));
  const room = ROOM_USE_CASES.find((r) => r.id === params.get("room"));
  const seriesId = params.get("series") || "";
  const discounted = params.get("discounted") === "1";
  const query = params.get("q")?.trim() || "";
  const bySeries = params.get("view") === "series";
  const kind = type?.id === "document-cabinets" ? CABINET_KINDS.find((k) => k === params.get("kind")) : undefined;
  const pages = Math.max(1, Number.parseInt(params.get("page") || "1", 10) || 1);

  const filters: CatalogFilters = {
    type: type?.id,
    group: group?.id,
    room: room?.id,
    series: seriesId,
    discounted,
    q: query,
  };
  const hasFilters = Boolean(type || group || otherCategory || room || seriesId || discounted || query || kind);

  // The page above the list changes with the filters. The list stays where it was on the screen.
  const list = useRef<HTMLElement>(null);
  const listTop = useRef<number | null>(null);
  const holdList = () => {
    listTop.current = list.current?.getBoundingClientRect().top ?? null;
  };
  useLayoutEffect(() => {
    if (listTop.current === null || !list.current) return;
    const shift = list.current.getBoundingClientRect().top - listTop.current;
    listTop.current = null;
    if (Math.abs(shift) > 1) window.scrollBy({ top: shift, behavior: "instant" as ScrollBehavior });
  }, [location.key]);

  /** The place of the customer and the grouping go along to the next step. */
  const kept = (href: string, changes: Record<string, string | null> = {}) => {
    const [pathname, search = ""] = href.split("?");
    const next = new URLSearchParams(search);
    const keep = { w: params.get("w"), h: params.get("h"), view: params.get("view"), ...changes };
    for (const [key, value] of Object.entries(keep)) if (value) next.set(key, value);
    next.set("lang", language);
    return `${pathname}?${next.toString()}`;
  };

  /** Choosing a filter is a step of its own in the history: "Back" undoes it. */
  const choose = (changes: CatalogFilters, other?: Record<string, string | null>) => {
    holdList();
    const next = { ...filters, ...changes };
    const href = catalogHref(next);
    const sameKind = changes.type === undefined && kind ? { kind } : {};
    const pathname = otherCategory && !next.type && !next.group ? href.replace(CATALOG_PATH, location.pathname) : href;
    navigate(kept(pathname, { ...sameKind, ...other }), { preventScrollReset: true });
  };

  /** "Show more", grouping and the size of the place refine the step and add nothing to the history. */
  const refine = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(location.search);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    next.delete("lang");
    next.set("lang", language);
    navigate({ pathname: location.pathname, search: `?${next.toString()}` }, { replace: true, preventScrollReset: true });
  };

  const clearAll = () => {
    holdList();
    navigate(kept(CATALOG_PATH), { preventScrollReset: true });
  };

  // ---------- the list ----------
  const products = useMemo(() => data?.products ?? [], [data]);
  const searchIndex = useMemo(
    () => buildSearchIndex(products, new Map(allSeries.map((s) => [s.id, s.name]))),
    [products, allSeries]
  );

  /** Everything but the type and the kind: the bar of types counts within it. */
  const withoutType = useMemo(() => {
    const found = query ? searchProducts(searchIndex, query) : products;
    return found.filter((p) => {
      const productGroup = getAssortmentGroupForProduct(p);
      if (group && productGroup !== group.id) return false;
      if (otherCategory && !inOtherCategory(p, otherCategory)) return false;
      if (
        room &&
        !room.assortmentIds?.includes(productGroup) &&
        !room.subcategoryIds?.includes(p.subcategory || "")
      ) {
        return false;
      }
      if (seriesId && !(p.collections || []).includes(seriesId)) return false;
      if (discounted && (isPriceOnRequest(p) || !discountFor(p._id, discounts))) return false;
      return true;
    });
  }, [products, searchIndex, query, group, otherCategory, room, seriesId, discounted, discounts]);

  const ofType = useMemo(
    () => (type ? withoutType.filter((p) => type.subcategories.includes(p.subcategory || "")) : withoutType),
    [withoutType, type]
  );
  const filtered = useMemo(() => (kind ? ofType.filter((p) => cabinetKind(p) === kind) : ofType), [ofType, kind]);

  const kinds = useMemo(() => {
    if (type?.id !== "document-cabinets") return [];
    const present = new Set(ofType.map(cabinetKind));
    return CABINET_KINDS.filter((k) => present.has(k));
  }, [type, ofType]);

  const typeBar = useMemo(
    () =>
      furnitureTypes
        .map((item) => ({
          id: item.id,
          count: withoutType.filter((p) => item.subcategories.includes(p.subcategory || "")).length,
        }))
        .filter((item) => item.count > 0 || item.id === type?.id || !data),
    [withoutType, type, data]
  );

  const seriesOptions = useMemo(() => {
    const used = new Set(
      products
        .filter((p) => !type || type.subcategories.includes(p.subcategory || ""))
        .flatMap((p) => p.collections || [])
    );
    if (seriesId) used.add(seriesId);
    return allSeries.filter((s) => used.has(s.id));
  }, [products, allSeries, type, seriesId]);

  const seriesGroups = useMemo(() => {
    if (!bySeries) return [];
    const map = new Map<string, ProductData[]>();
    for (const p of filtered) {
      const id = productSeries(p) ?? "";
      map.set(id, [...(map.get(id) ?? []), p]);
    }
    const order = new Map(allSeries.map((s, i) => [s.id, i]));
    return [...map.entries()].sort(([a], [b]) => (order.get(a) ?? 999) - (order.get(b) ?? 999));
  }, [bySeries, filtered, allSeries]);

  // ---------- the place ----------
  const triedOn: FurnitureType | undefined =
    query || discounted || room || otherCategory || (group && !type) ? undefined : (type ?? typeById(SHOWN_FIRST));
  const place = triedOn?.place;

  const givenWidth = sizeParam(params.get("w"), WALL_LIMITS.width);
  const givenHeight = sizeParam(params.get("h"), WALL_LIMITS.height);
  const [typed, setTyped] = useState<WallSize | null>(null);
  const wall: WallSize = typed ?? {
    width: givenWidth ?? place?.width ?? 3000,
    height: givenHeight ?? place?.height ?? 2100,
  };
  const measured = Boolean(place && (typed || givenWidth || givenHeight));

  // The drawing follows the hand at once, the address a moment later.
  useEffect(() => {
    if (!typed) return;
    const timer = setTimeout(() => {
      refine({ w: String(typed.width), h: place?.repeat ? String(typed.height) : params.get("h") });
      setTyped(null);
    }, 500);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only a new size starts the timer again
  }, [typed]);

  const pieces = useMemo(() => {
    if (!triedOn) return [];
    const candidates = products.filter((p) => triedOn.subcategories.includes(p.subcategory || ""));
    const chosen = seriesId ? candidates.filter((p) => p.collections?.includes(seriesId)) : [];
    if (chosen.length > 0) return chosen.flatMap(piecesOf);
    if (!triedOn.place?.repeat) return candidates.flatMap(piecesOf);
    // Cabinets in a row belong together: one series.
    const count = new Map<string, number>();
    for (const p of candidates) {
      const id = productSeries(p) ?? "";
      count.set(id, (count.get(id) ?? 0) + 1);
    }
    const best = count.has(SERIES_SHOWN_FIRST)
      ? SERIES_SHOWN_FIRST
      : [...count.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
    return candidates.filter((p) => (productSeries(p) ?? "") === best).flatMap(piecesOf);
  }, [products, triedOn, seriesId]);

  const productBySlug = useMemo(() => new Map(products.map((p) => [p.slug, p])), [products]);
  const titleOf = (product?: ProductData) =>
    product ? nameWithSeries(productName(product, language), seriesBySlug(productSeries(product))?.name ?? "") : "";

  const addRow = (row: WallPiece[]) => {
    const count = new Map<string, { piece: WallPiece; quantity: number }>();
    for (const piece of row) {
      const key = `${piece.slug}|${piece.sku}`;
      count.set(key, { piece, quantity: (count.get(key)?.quantity ?? 0) + 1 });
    }
    for (const { piece, quantity } of count.values()) {
      const product = productBySlug.get(piece.slug);
      const variant = product && activeVariants(product).find((v) => v.sku === piece.sku);
      if (product && variant) {
        addToCart(requestItem(product, variant, language, { selection: decor.selection }), quantity);
      }
    }
    toast.success(t("card.added"), { action: { label: t("card.openRequest"), onClick: () => navigate("/cart") } });
  };

  /** Too wide or too tall for the measured place in every size it is made in. */
  const misfit = (product: ProductData): string | undefined => {
    if (!measured) return undefined;
    const sizes = piecesOf(product);
    if (sizes.length === 0) return undefined;
    const wide = Math.min(...sizes.map((s) => s.width)) - wall.width;
    if (wide > 0) return t("wall.tooWide", { mm: wide });
    const tall = place?.repeat ? Math.min(...sizes.map((s) => s.height)) - wall.height : 0;
    return tall > 0 ? t("wall.tooTall", { mm: tall }) : undefined;
  };

  // ---------- titles ----------
  const typeName = type ? t(`furnitureTypes.${type.id}`) : "";
  const title = query
    ? t("catalog.searchTitle", { query })
    : typeName ||
      (room && localized(room.name, language)) ||
      (group && localized(group.name, language)) ||
      (discounted ? t("discounts.discountedProducts") : t("catalog.title"));
  const lead = query
    ? undefined
    : (!type && room && localized(room.description, language)) ||
      (!type && group && localized(group.description, language)) ||
      undefined;
  const categoryId = type?.id || group?.id || otherCategory;

  const [grid, gridWidth] = useElementWidth<HTMLDivElement>(1200);
  const commonScale = useMemo(
    () => (bySeries ? gridScale(filtered, gridWidth).scale : undefined),
    [bySeries, filtered, gridWidth]
  );

  if (otherCategory && !OTHER_CATEGORIES.has(otherCategory)) return <NotFound />;

  const crumbs = (
    <nav className="mk-crumbs" aria-label={t("breadcrumb.label")}>
      <Link to="/">{t("breadcrumb.home")}</Link>
      {hasFilters ? <Link to={CATALOG_PATH}>{t("breadcrumb.catalog")}</Link> : <span>{t("breadcrumb.catalog")}</span>}
      {hasFilters && !query && <span aria-current="page">{title}</span>}
    </nav>
  );

  const chips = [
    query && { key: "q", label: `«${query}»`, clear: { q: null } },
    group && type && { key: "group", label: localized(group.shortName, language), clear: { group: null } },
    discounted && { key: "discounted", label: t("discounts.discountedProducts"), clear: { discounted: false } },
  ].filter(Boolean) as { key: string; label: string; clear: CatalogFilters }[];

  // A button for the last few models is not worth a tap.
  const shown = filtered.length - pages * PAGE_SIZE <= 4 ? filtered.length : pages * PAGE_SIZE;
  const shownSeries = pages * SERIES_ON_PAGE;

  return (
    <Layout>
      <SEO {...(categoryId ? categorySeo(categoryId, t, language) : pageSeo("/catalog", t))} />

      <section className="mk-scene">
        {place && (pieces.length > 0 || isLoading) ? (
          <WallTool
            head={
              <div className="catalog__title">
                {crumbs}
                <h1 className="mk-h1">{type ? title : t("wall.title")}</h1>
                <p className="mk-lead">{t(place.repeat ? "wall.lead" : "wall.leadOne")}</p>
              </div>
            }
            size={wall}
            onChange={setTyped}
            pieces={pieces}
            loading={isLoading}
            drawn={place.drawn}
            exact={place.exact}
            repeat={place.repeat}
            noun={place.noun}
            nameOf={(piece) => titleOf(productBySlug.get(piece.slug))}
            onAdd={addRow}
            onAskOwn={() => setAskOwn(true)}
          />
        ) : (
          <div className="mk-container mk-band__inner">
            <div className="catalog__title">
              {crumbs}
              <h1 className="mk-h1">{title}</h1>
              {lead && <p className="mk-lead">{lead}</p>}
            </div>
            <DecorPicker />
          </div>
        )}
      </section>

      <TypeBar
        items={typeBar.map((item) => ({
          ...item,
          href: kept(catalogHref({ ...filters, type: item.id })),
        }))}
        active={type?.id}
        allHref={kept(catalogHref({ ...filters, type: null }))}
        onPick={holdList}
      />

      <section ref={list} id="catalogue" className="mk-container catalog">
        <header className="catalog__head">
          <h2 className="mk-h2 catalog__heading">
            {typeName || t("catalog.allModels")}{" "}
            {!isLoading && !isError && <span className="mk-num catalog__count">{filtered.length}</span>}
          </h2>
          <div className="catalog__filters">
            <CustomSelect
              value={seriesId}
              onChange={(value) => choose({ series: value || null })}
              ariaLabel={t("common.series")}
              className={seriesId ? "is-chosen" : undefined}
              options={[
                { value: "", label: t("catalog.anySeries"), short: t("common.series") },
                ...seriesOptions.map((s) => ({ value: s.id, label: s.name })),
              ]}
            />
            <CustomSelect
              value={room?.id ?? ""}
              onChange={(value) => choose({ room: value || null })}
              ariaLabel={t("catalog.roomLabel")}
              className={room ? "is-chosen" : undefined}
              options={[
                { value: "", label: t("catalog.anyRoom"), short: t("home.roomLabel") },
                ...ROOM_USE_CASES.map((r) => ({ value: r.id, label: localized(r.name, language) })),
              ]}
            />
            <button
              type="button"
              className="mk-chip"
              aria-pressed={bySeries}
              onClick={() => refine({ view: bySeries ? null : "series", page: null })}
            >
              {t("catalog.viewBySeries")}
            </button>
          </div>
        </header>

        {(kinds.length > 1 || chips.length > 0 || hasFilters) && (
          <div className="mk-chips catalog__chips">
            {kinds.length > 1 && (
              <div className="mk-chips" role="group" aria-label={t("catalog.kindLabel")}>
                {[undefined, ...kinds].map((k?: CabinetKind) => (
                  <button
                    key={k ?? "all"}
                    type="button"
                    className="mk-chip"
                    aria-pressed={kind === k}
                    onClick={() => choose({}, { kind: k ?? null })}
                  >
                    {t(`catalog.kinds.${k ?? "all"}`)}
                  </button>
                ))}
              </div>
            )}
            {chips.map((chip) => (
              <button key={chip.key} type="button" className="mk-chip is-active" onClick={() => choose(chip.clear)}>
                {chip.label}
                <X size={18} aria-hidden="true" />
                <span className="mk-visually-hidden">{t("catalog.removeFilter")}</span>
              </button>
            ))}
            {(seriesId || room || chips.length > 0) && (
              <button type="button" className="mk-link catalog__reset" onClick={clearAll}>
                {t("catalog.clearFilters")}
              </button>
            )}
          </div>
        )}

        <div ref={grid}>
          {isLoading ? (
            <ProductGridSkeleton />
          ) : isError ? (
            <CatalogError onRetry={() => refetch()} />
          ) : filtered.length === 0 ? (
            <CatalogEmpty>
              {hasFilters && (
                <button type="button" className="mk-btn mk-btn--outline" onClick={clearAll}>
                  {t("catalog.clearFilters")}
                </button>
              )}
            </CatalogEmpty>
          ) : bySeries ? (
            seriesGroups.slice(0, shownSeries).map(([id, items]) => {
              const meta = seriesBySlug(id);
              return (
                <section key={id || "none"} className="catalog__series">
                  <div className="catalog__series-head">
                    <h3 className="mk-h2 mk-h2--small">{meta?.name ?? t("catalog.withoutSeries")}</h3>
                    {meta && (
                      <Link to={`/series/${meta.slug}`} className="mk-link">
                        {t("catalog.openSeries")}
                      </Link>
                    )}
                  </div>
                  <ModelGrid
                    products={items}
                    shown={MODELS_OF_SERIES}
                    discounts={discounts}
                    misfit={misfit}
                    scale={commonScale}
                  />
                  {meta && items.length > MODELS_OF_SERIES && (
                    <button
                      type="button"
                      className="mk-btn mk-btn--outline mk-btn--small"
                      onClick={() => choose({ series: id }, { view: null })}
                    >
                      {t("catalog.expandMoreModels", { count: items.length })}
                    </button>
                  )}
                </section>
              );
            })
          ) : (
            <ModelGrid products={filtered} shown={shown} discounts={discounts} misfit={misfit} />
          )}
        </div>

        {!isLoading && !isError && (bySeries ? seriesGroups.length > shownSeries : filtered.length > shown) && (
          <div className="catalog__more">
            <button
              type="button"
              className="mk-btn mk-btn--outline"
              onClick={() => refine({ page: String(pages + 1) })}
            >
              {bySeries
                ? t("catalog.showMoreSeries")
                : t("catalog.showMore", { count: Math.min(PAGE_SIZE, filtered.length - shown) })}
            </button>
          </div>
        )}
      </section>

      {type?.id === "conference-tables" && <MeetingTables />}

      <RecentlyViewedSection />

      <OrderRequestModal
        isOpen={askOwn}
        onClose={() => setAskOwn(false)}
        contextSummary={[
          t("wall.ownContext", { what: triedOn ? t(`furnitureTypes.${triedOn.id}`) : "" }),
          seriesId && `${t("common.series")} ${seriesBySlug(seriesId)?.name ?? seriesId}`,
          place?.repeat
            ? t("wall.placeSize", { width: wall.width, height: wall.height })
            : t("wall.placeWidth", { width: wall.width }),
          t(`decor.${decor.id}`),
        ]
          .filter(Boolean)
          .join(" · ")}
      />
    </Layout>
  );
}
