// src/pages/Catalog.tsx — the storefront home page: catalog with filters.
import { useMemo, useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, X } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useDiscounts, useProducts } from "@/hooks/useCatalog";
import { ProductCard } from "@/components/catalog/ProductCard";
import {
  CatalogEmpty,
  CatalogError,
  ProductGridSkeleton,
} from "@/components/catalog/CatalogStates";
import {
  categoriesWithProducts,
  collections,
  priceRange,
  productName,
  subcategoriesWithProducts,
} from "@/lib/catalog";
import { cn } from "@/lib/utils";
import "@/components/catalog/catalog.css";
import "./catalog-page.css";

const PAGE_SIZE = 24;

type SortKey = "default" | "price-asc" | "price-desc" | "name";

export default function Catalog() {
  const { t, language } = useLanguage();
  const { data, isLoading, isError, refetch, isFetching } = useProducts();
  const { discounts } = useDiscounts();
  const [params, setParams] = useSearchParams();

  const category = params.get("category") || "";
  const subcategory = params.get("subcategory") || "";
  const series = params.get("series") || "";
  const sort = (params.get("sort") || "default") as SortKey;
  const query = params.get("q") || "";
  const pages = Math.max(1, Number.parseInt(params.get("page") || "1", 10) || 1);

  // Local state for the search box so typing is instant; the URL follows.
  const [search, setSearch] = useState(query);
  useEffect(() => setSearch(query), [query]);

  const products = useMemo(() => data?.products ?? [], [data]);

  const update = (changes: Record<string, string | null>, resetPage = true) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    if (resetPage) next.delete("page");
    setParams(next, { replace: true, preventScrollReset: true });
  };

  useEffect(() => {
    const id = setTimeout(() => {
      if (search.trim() !== query) update({ q: search.trim() || null });
    }, 300);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const categoryOptions = useMemo(() => categoriesWithProducts(products), [products]);
  const subcategoryOptions = useMemo(
    () => (category ? subcategoriesWithProducts(products, category) : []),
    [products, category]
  );
  const seriesOptions = useMemo(() => {
    const used = new Set(products.flatMap((p) => p.collections || []));
    return collections.filter((c) => used.has(c.id));
  }, [products]);
  const hasPrices = useMemo(() => products.some((p) => priceRange(p).min > 0), [products]);

  const filtered = useMemo(() => {
    const needle = query.toLowerCase();
    let list = products.filter(
      (p) =>
        (!category || p.category === category) &&
        (!subcategory || p.subcategory === subcategory) &&
        (!series || (p.collections || []).includes(series)) &&
        (!needle ||
          productName(p, language).toLowerCase().includes(needle) ||
          (p.collections || []).some((c) => c.includes(needle)))
    );

    if (sort === "name") {
      list = [...list].sort((a, b) => productName(a, language).localeCompare(productName(b, language)));
    } else if (sort === "price-asc" || sort === "price-desc") {
      const dir = sort === "price-asc" ? 1 : -1;
      // Products without a price go last in both directions.
      list = [...list].sort((a, b) => {
        const pa = priceRange(a).min;
        const pb = priceRange(b).min;
        if (!pa || !pb) return pa ? -1 : pb ? 1 : 0;
        return (pa - pb) * dir;
      });
    }
    return list;
  }, [products, category, subcategory, series, query, sort, language]);

  const visible = filtered.slice(0, pages * PAGE_SIZE);
  const hasFilters = Boolean(category || subcategory || series || query);

  return (
    <Layout>
      <SEO
        title={t("catalog.seo.title")}
        description={t("catalog.seo.description")}
        url="https://lux-furniture-demo.netlify.app/"
      />

      <section className="catalog-page container-luxury">
        <header className="catalog-page__head">
          <h1 className="catalog-page__title">{t("catalog.title")}</h1>
          {!isLoading && !isError && (
            <p className="catalog-page__count">
              {t("catalog.productsCount", { count: filtered.length })}
            </p>
          )}
        </header>

        {/* Category chips */}
        <nav className="chips" aria-label={t("catalog.category")}>
          <button
            type="button"
            className={cn("chip", !category && "chip--active")}
            onClick={() => update({ category: null, subcategory: null })}
          >
            {t("catalog.all")}
          </button>
          {categoryOptions.map((c) => (
            <button
              key={c.id}
              type="button"
              className={cn("chip", category === c.id && "chip--active")}
              onClick={() => update({ category: c.id, subcategory: null })}
            >
              {t(c.nameKey)}
            </button>
          ))}
        </nav>

        {subcategoryOptions.length > 1 && (
          <nav className="chips chips--secondary" aria-label={t("catalog.subcategory")}>
            <button
              type="button"
              className={cn("chip chip--small", !subcategory && "chip--active")}
              onClick={() => update({ subcategory: null })}
            >
              {t("catalog.allInCategory")}
            </button>
            {subcategoryOptions.map((s) => (
              <button
                key={s.id}
                type="button"
                className={cn("chip chip--small", subcategory === s.id && "chip--active")}
                onClick={() => update({ subcategory: s.id })}
              >
                {t(s.nameKey)}
              </button>
            ))}
          </nav>
        )}

        {/* Search, series and sort */}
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

          <select
            className="catalog-select"
            value={series}
            onChange={(e) => update({ series: e.target.value || null })}
            aria-label={t("common.series")}
          >
            <option value="">{t("common.series")}: {t("catalog.all")}</option>
            {seriesOptions.map((c) => (
              <option key={c.id} value={c.id}>
                {t(c.nameKey)}
              </option>
            ))}
          </select>

          <select
            className="catalog-select"
            value={sort}
            onChange={(e) => update({ sort: e.target.value === "default" ? null : e.target.value })}
            aria-label={t("catalog.sort")}
          >
            <option value="default">{t("catalog.sortDefault")}</option>
            <option value="name">A → Z</option>
            {hasPrices && <option value="price-asc">{t("catalog.priceLowHigh")}</option>}
            {hasPrices && <option value="price-desc">{t("catalog.priceHighLow")}</option>}
          </select>

          {hasFilters && (
            <button
              type="button"
              className="catalog-reset"
              onClick={() => {
                setSearch("");
                setParams(new URLSearchParams(), { replace: true, preventScrollReset: true });
              }}
            >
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
              <button
                type="button"
                className="btn-ghost-luxury"
                onClick={() => {
                  setSearch("");
                  setParams(new URLSearchParams(), { replace: true, preventScrollReset: true });
                }}
              >
                {t("catalog.clearFilters")}
              </button>
            )}
          </CatalogEmpty>
        ) : (
          <>
            <div className={cn("pgrid pgrid--wide", isFetching && "is-refreshing")}>
              {visible.map((product, index) => (
                <ProductCard
                  key={product._id || product.slug}
                  product={product}
                  discounts={discounts}
                  priority={index < 4}
                />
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
    </Layout>
  );
}
