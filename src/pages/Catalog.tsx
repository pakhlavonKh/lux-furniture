// src/pages/Catalog.tsx — the catalogue. /catalog shows the types of furniture in pictures; the page of
// a type (/category/desks) shows one picture for each series, a search or a filter shows single models.
// Everything chosen is in the address.
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { MoveHorizontal, SlidersHorizontal, X } from "lucide-react";
import { toast } from "sonner";
import { CatalogEmpty, CatalogError, ProductGridSkeleton } from "@/components/catalog/CatalogStates";
import { FilterSheet, type FilterGroup } from "@/components/catalog/FilterSheet";
import { MeetingTables } from "@/components/catalog/MeetingTables";
import { ModelGrid } from "@/components/catalog/ModelGrid";
import { TypeHead } from "@/components/catalog/TypeHead";
import { TypeTiles } from "@/components/catalog/TypeTiles";
import { WallTool } from "@/components/catalog/WallTool";
import { OrderRequestModal } from "@/components/common/OrderRequestModal";
import { PageHead } from "@/components/common/PageHead";
import { Layout } from "@/components/layout/Layout";
import { DecorPicker } from "@/components/scene/DecorPicker";
import { SEO } from "@/components/SEO";
import { useLanguage } from "@/contexts/useLanguageHook";
import { ASSORTMENT_GROUPS, getAssortmentGroupForProduct, ROOM_USE_CASES, type RoomUseCaseConfig } from "@/data/catalogueConfig";
import { furnitureTypes, typeById } from "@/data/furnitureTypes";
import { useDiscounts, useProducts } from "@/hooks/useCatalog";
import { usePlural } from "@/hooks/usePlural";
import { useSeries } from "@/hooks/useSeries";
import type { ProductData } from "@/lib/api";
import { CABINET_KINDS, cabinetKind } from "@/lib/cabinetKinds";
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
import { familiesOf, type Family } from "@/lib/families";
import { modelItem, type GridItem } from "@/lib/gridItems";
import { requestItem } from "@/lib/requestItem";
import { buildSearchIndex, searchProducts } from "@/lib/search";
import { categorySeo, pageSeo } from "@/lib/seo";
import { dimensionsOf, shotOf } from "@/lib/shots";
import { WALL_LIMITS, type WallItem, type WallPiece, type WallSize } from "@/lib/wall";
import NotFound from "./NotFound";
import "./catalog-page.css";

const PAGE_SIZE = 24;
/** Cabinets in a row belong together: this series stands at the wall first. */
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

const inRoom = (product: ProductData, room: RoomUseCaseConfig) =>
  Boolean(
    room.assortmentIds?.includes(getAssortmentGroupForProduct(product)) ||
      room.subcategoryIds?.includes(product.subcategory || "")
  );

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

/** The model that stands for its family: the first one, of cabinets the tallest. */
function coverOf({ products }: Family, tallest: boolean): ProductData {
  if (!tallest) return products[0];
  const size = (p: ProductData) => dimensionsOf(p, activeVariants(p)[0]?.size) ?? { height: 0, width: 0 };
  return products.reduce((best, p) => {
    const [a, b] = [size(best), size(p)];
    return b.height > a.height || (b.height === a.height && b.width > a.width) ? p : best;
  });
}

/** A number of the address within its limits. */
function sizeParam(value: string | null, [min, max]: readonly [number, number]): number | undefined {
  const n = Number(value);
  return value && Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : undefined;
}

export default function Catalog() {
  const { t, language } = useLanguage();
  const plural = usePlural();
  const { slug: routeCategory } = useParams<{ slug?: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { data, isLoading, isError, refetch } = useProducts();
  const { discounts } = useDiscounts();
  const { series: allSeries, seriesBySlug } = useSeries();
  const decor = useDecor();
  const [filtering, setFiltering] = useState(false);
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
  const kind = type?.id === "document-cabinets" ? CABINET_KINDS.find((k) => k === params.get("kind")) : undefined;
  const pages = Math.max(1, Number.parseInt(params.get("page") || "1", 10) || 1);

  const filters: CatalogFilters = { type: type?.id, group: group?.id, room: room?.id, series: seriesId, discounted, q: query };
  const narrowed = Boolean(seriesId || room || kind || (group && type) || (discounted && type));
  const landing = !type && !group && !otherCategory && !room && !seriesId && !discounted && !query;

  const withLanguage = (pathname: string, next: URLSearchParams) => {
    next.delete("lang");
    next.set("lang", language);
    return { pathname, search: `?${next.toString()}` };
  };

  /** Choosing a filter is a step of its own in the history: "Back" undoes it. */
  const choose = (changes: CatalogFilters, other: Record<string, string | null> = {}) => {
    const chosen = { ...filters, ...changes };
    const [pathname, search = ""] = catalogHref(chosen).split("?");
    const next = new URLSearchParams(search);
    const sameType = changes.type === undefined;
    const kept = { kind: sameType ? (kind ?? null) : null, w: sameType ? params.get("w") : null, h: sameType ? params.get("h") : null };
    for (const [key, value] of Object.entries({ ...kept, ...other })) if (value) next.set(key, value);
    const place = otherCategory && !chosen.type && !chosen.group ? location.pathname : pathname;
    navigate(withLanguage(place, next), { preventScrollReset: true });
  };

  /** "Show more" and the size of the wall refine the step and add nothing to the history. */
  const refine = (changes: Record<string, string | null>, replace = true) => {
    const next = new URLSearchParams(location.search);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    navigate(withLanguage(location.pathname, next), { replace, preventScrollReset: true });
  };

  // ---------- the list ----------
  const products = useMemo(() => data?.products ?? [], [data]);
  const searchIndex = useMemo(
    () => buildSearchIndex(products, new Map(allSeries.map((s) => [s.id, s.name]))),
    [products, allSeries]
  );

  /** Everything the address asks for but the filters of the sheet: they choose within it. */
  const within = useMemo(() => {
    const found = query ? searchProducts(searchIndex, query) : products;
    return found.filter(
      (p) =>
        (!type || type.subcategories.includes(p.subcategory || "")) &&
        (!group || getAssortmentGroupForProduct(p) === group.id) &&
        (!otherCategory || inOtherCategory(p, otherCategory)) &&
        (!discounted || (!isPriceOnRequest(p) && Boolean(discountFor(p._id, discounts))))
    );
  }, [products, searchIndex, query, type, group, otherCategory, discounted, discounts]);

  // ---------- the wall ----------
  const place = type?.place;
  const givenWidth = sizeParam(params.get("w"), WALL_LIMITS.width);
  const givenHeight = sizeParam(params.get("h"), WALL_LIMITS.height);
  const [typed, setTyped] = useState<WallSize | null>(null);
  const width = typed?.width ?? givenWidth ?? place?.width ?? 3000;
  const height = typed?.height ?? givenHeight ?? place?.height ?? 2100;
  const wall = useMemo<WallSize>(() => ({ width, height }), [width, height]);
  const measuring = Boolean(place && !query && (typed || givenWidth || givenHeight));

  // The drawing follows the hand at once, the address a moment later.
  useEffect(() => {
    if (!typed) return;
    const timer = setTimeout(() => {
      refine({ w: String(typed.width), h: place?.repeat ? String(typed.height) : null });
      setTyped(null);
    }, 500);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only a new size starts the timer again
  }, [typed]);

  const filtered = useMemo(
    () =>
      within.filter((p) => {
        if (room && !inRoom(p, room)) return false;
        if (seriesId && !(p.collections || []).includes(seriesId)) return false;
        if (kind && cabinetKind(p) !== kind) return false;
        if (!measuring) return true;
        // At a measured wall only what fits it is worth looking at.
        return piecesOf(p).some((s) => s.width <= wall.width && (!place?.repeat || s.height <= wall.height));
      }),
    [within, room, seriesId, kind, measuring, wall, place]
  );

  const pieces = useMemo(() => {
    if (!type || !measuring) return [];
    const candidates = within.filter((p) => !seriesId || p.collections?.includes(seriesId));
    if (seriesId || !type.place?.repeat) return candidates.flatMap(piecesOf);
    const families = familiesOf(candidates);
    const row =
      families.find((f) => f.series === SERIES_SHOWN_FIRST) ??
      [...families].sort((a, b) => b.products.length - a.products.length)[0];
    return (row?.products ?? []).flatMap(piecesOf);
  }, [within, type, measuring, seriesId]);

  const titleOf = (product?: ProductData) =>
    product ? nameWithSeries(productName(product, language), seriesBySlug(productSeries(product))?.name ?? "") : "";

  const addRow = (row: WallItem[]) => {
    const count = new Map<string, { item: WallItem; quantity: number }>();
    for (const item of row) {
      const key = [item.piece.slug, item.piece.sku, item.width, item.height].join("|");
      count.set(key, { item, quantity: (count.get(key)?.quantity ?? 0) + 1 });
    }
    for (const { item, quantity } of count.values()) {
      const { piece } = item;
      const product = products.find((p) => p.slug === piece.slug);
      const variant = product && activeVariants(product).find((v) => v.sku === piece.sku);
      // Made to measure: whole millimetres, so that the row is never wider than the wall.
      const [width, height] = [Math.floor(item.width), Math.floor(item.height)];
      const own = width !== piece.width || height !== piece.height;
      if (product && variant) {
        addToCart(
          requestItem(product, variant, language, {
            selection: {
              ...decor.selection,
              ...(own && { width: String(width), depth: String(piece.depth), height: String(height) }),
            },
          }),
          quantity
        );
      }
    }
    toast.success(t("card.added"), { action: { label: t("card.openRequest"), onClick: () => navigate("/cart") } });
  };

  // ---------- pictures ----------
  /** A search, a series or a kind asks for models; otherwise one picture stands for a family. */
  const single = Boolean(query || kind || (seriesId && type));
  const families = useMemo(() => (single ? [] : familiesOf(filtered)), [single, filtered]);
  // A button for the last few models is not worth a tap.
  const shown = filtered.length - pages * PAGE_SIZE <= 4 ? filtered.length : pages * PAGE_SIZE;
  const items: GridItem[] = single
    ? filtered
        .slice(0, shown)
        .map((product) => modelItem(product, language, seriesId && !query ? "" : seriesBySlug(productSeries(product))?.name))
    : families.map((family) => {
        const product = coverOf(family, Boolean(typeById(family.type)?.place?.repeat));
        const seriesName = seriesBySlug(family.series)?.name;
        const typeName = family.type ? t(`furnitureTypes.${family.type}`) : "";
        const count = family.products.length;
        return {
          key: family.key,
          product,
          products: family.products,
          name: (seriesId && !type && typeName) || seriesName || productName(product, language),
          note: [!type && !seriesId && seriesName && typeName, count > 1 && plural("home.models", count)].filter(Boolean).join(", "),
        };
      });

  // ---------- filters ----------
  const present = <T,>(options: T[], has: (product: ProductData, option: T) => boolean) =>
    options.filter((option) => within.some((p) => has(p, option)));
  const kinds = type?.id === "document-cabinets" ? present([...CABINET_KINDS], (p, k) => cabinetKind(p) === k) : [];
  const types = type ? [] : present(furnitureTypes, (p, f) => f.subcategories.includes(p.subcategory || ""));
  const seriesHere = present(allSeries, (p, s) => (p.collections || []).includes(s.id));
  const rooms = present(ROOM_USE_CASES, inRoom);
  const groups: FilterGroup[] = [
    {
      id: "kind",
      title: t("catalog.kindLabel"),
      value: kind ?? "",
      options: kinds.map((k) => ({ value: k, label: t(`catalog.kinds.${k}`) })),
      onChoose: (value: string) => choose({}, { kind: value || null }),
    },
    {
      id: "type",
      title: t("catalog.typesLabel"),
      value: "",
      options: types.map((f) => ({ value: f.id, label: t(`furnitureTypes.${f.id}`) })),
      onChoose: (value: string) => choose({ type: value }),
    },
    {
      id: "room",
      title: t("catalog.roomLabel"),
      value: room?.id ?? "",
      options: rooms.map((r) => ({ value: r.id, label: localized(r.name, language) })),
      onChoose: (value: string) => choose({ room: value || null }),
    },
    {
      id: "series",
      title: t("common.series"),
      value: seriesId,
      options: seriesHere.map((s) => ({ value: s.id, label: s.name })),
      onChoose: (value: string) => choose({ series: value || null }),
    },
  ].filter((g) => g.options.length > 1 || g.value);

  const chips = [
    group && type && { key: "group", label: localized(group.shortName, language), clear: () => choose({ group: null }) },
    discounted && type && { key: "discounted", label: t("discounts.discountedProducts"), clear: () => choose({ discounted: false }) },
    kind && { key: "kind", label: t(`catalog.kinds.${kind}`), clear: () => choose({}, { kind: null }) },
    room && (type || query) && { key: "room", label: localized(room.name, language), clear: () => choose({ room: null }) },
    seriesId && { key: "series", label: seriesBySlug(seriesId)?.name ?? seriesId, clear: () => choose({ series: null }) },
  ].filter(Boolean) as { key: string; label: string; clear: () => void }[];
  const clearAll = () => choose({ group: routeGroup ?? null, room: null, series: null, discounted: false }, { kind: null });

  // ---------- titles ----------
  const title = query
    ? t("catalog.searchTitle", { query })
    : (type && t(`furnitureTypes.${type.id}`)) ||
      (room && localized(room.name, language)) ||
      (group && localized(group.name, language)) ||
      (discounted ? t("discounts.discountedProducts") : t("catalog.title"));
  const categoryId = type?.id || group?.id || otherCategory;
  const inPicture = Boolean(type && !query);

  if (otherCategory && !OTHER_CATEGORIES.has(otherCategory)) return <NotFound />;

  const seo = <SEO {...(categoryId ? categorySeo(categoryId, t, language) : pageSeo("/catalog", t))} />;
  if (landing) {
    return (
      <Layout>
        {seo}
        <PageHead title={t("catalog.title")} />
        <section className="mk-container catalog catalog--types">
          <TypeTiles
            known={data && new Set(furnitureTypes.filter((f) => products.some((p) => f.subcategories.includes(p.subcategory || ""))).map((f) => f.id))}
          />
        </section>
      </Layout>
    );
  }

  return (
    <Layout over={inPicture}>
      {seo}
      {!type || query ? (
        <PageHead title={title} />
      ) : measuring && place ? (
        <WallTool
          title={title}
          pigment={type.pigment}
          size={wall}
          onChange={setTyped}
          pieces={pieces}
          loading={isLoading}
          drawn={place.drawn}
          repeat={place.repeat}
          noun={place.noun}
          nameOf={(piece) => titleOf(products.find((p) => p.slug === piece.slug))}
          openLabel={t(type.id === "chests" ? "product.viewOpen" : "product.viewOpenDoors")}
          onAdd={addRow}
          onAskOwn={() => setAskOwn(true)}
          onClose={() => {
            setTyped(null);
            refine({ w: null, h: null }, false);
          }}
        />
      ) : (
        <TypeHead type={type} title={title} />
      )}

      <section className="mk-container catalog">
        <div className="catalog__bar">
          {chips.map((chip) => (
            <button key={chip.key} type="button" className="mk-chip is-active" onClick={chip.clear}>
              {chip.label}
              <X size={18} aria-hidden="true" />
              <span className="mk-visually-hidden">{t("catalog.removeFilter")}</span>
            </button>
          ))}
          <span className="catalog__space" />
          {place && !query && !measuring && (
            <button
              type="button"
              className="mk-chip"
              onClick={() => refine({ w: String(place.width), h: place.repeat ? String(place.height) : null }, false)}
            >
              <MoveHorizontal size={19} aria-hidden="true" />
              {t(place.repeat ? "wall.title" : "wall.titleOne")}
            </button>
          )}
          {(groups.length > 0 || isLoading) && (
            <button
              type="button"
              className="mk-chip"
              aria-haspopup="dialog"
              disabled={isLoading}
              onClick={() => setFiltering(true)}
            >
              <SlidersHorizontal size={18} aria-hidden="true" />
              {t("catalog.filter")}
            </button>
          )}
        </div>

        {isLoading ? (
          <ProductGridSkeleton />
        ) : isError ? (
          <CatalogError onRetry={() => refetch()} />
        ) : items.length > 0 ? (
          <ModelGrid items={items} discounts={discounts} />
        ) : (
          !measuring && (
            <CatalogEmpty>
              {narrowed ? (
                <button type="button" className="mk-btn mk-btn--outline" onClick={clearAll}>
                  {t("catalog.clearFilters")}
                </button>
              ) : (
                <Link to={CATALOG_PATH} className="mk-btn mk-btn--outline">
                  {t("product.backToCatalog")}
                </Link>
              )}
            </CatalogEmpty>
          )
        )}

        {single && !isLoading && filtered.length > shown && (
          <div className="catalog__more">
            <button type="button" className="mk-btn mk-btn--outline" onClick={() => refine({ page: String(pages + 1) })}>
              {t("catalog.showMore", { count: Math.min(PAGE_SIZE, filtered.length - shown) })}
            </button>
          </div>
        )}
      </section>

      {type?.id === "conference-tables" && !query && <MeetingTables />}

      {filtering && (
        <FilterSheet
          groups={groups}
          done={t("catalog.showFound", { models: plural("home.models", filtered.length) })}
          onClear={narrowed ? clearAll : undefined}
          onClose={() => setFiltering(false)}
        >
          <h3 className="sheet__title">{t("catalog.colour")}</h3>
          <DecorPicker />
        </FilterSheet>
      )}

      <OrderRequestModal
        isOpen={askOwn}
        onClose={() => setAskOwn(false)}
        contextSummary={[
          t("wall.ownContext", { what: title }),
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
