// src/components/layout/Search.tsx — search of the header. In the catalogue every letter filters the
// page itself; on other pages the closest models are listed right under the field. An empty field
// offers the models looked at before.
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Search as SearchIcon, X } from "lucide-react";
import { ProductPicture } from "@/components/catalog/ProductPicture";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useProducts } from "@/hooks/useCatalog";
import { useSeries } from "@/hooks/useSeries";
import type { ProductData } from "@/lib/api";
import { activeVariants, nameWithSeries, productName, productSeries } from "@/lib/catalog";
import { CATALOG_PATH, catalogHref, isCatalogPath } from "@/lib/catalogUrl";
import { clearRecentlyViewed, useRecentlyViewed } from "@/lib/recentlyViewed";
import { buildSearchIndex, searchProducts } from "@/lib/search";

const SHOWN = 5;

interface SearchProps {
  id: string;
  autoFocus?: boolean;
  /** The results are on the screen: the menu can be closed. */
  onDone: () => void;
}

export function Search({ id, autoFocus, onDone }: SearchProps) {
  const { t, language } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const input = useRef<HTMLInputElement>(null);
  const inCatalog = isCatalogPath(location.pathname);
  const urlQuery = (inCatalog && new URLSearchParams(location.search).get("q")) || "";
  const [query, setQuery] = useState(urlQuery);
  useEffect(() => setQuery(urlQuery), [urlQuery]);

  useEffect(() => {
    if (autoFocus) input.current?.focus({ preventScroll: true });
  }, [autoFocus]);

  /** Same page of the catalogue with another query. */
  const withQuery = (q: string) => {
    const next = new URLSearchParams(location.search);
    if (q) next.set("q", q);
    else next.delete("q");
    next.delete("page");
    next.delete("lang");
    next.set("lang", language);
    return { pathname: location.pathname, search: `?${next.toString()}` };
  };

  useEffect(() => {
    if (!inCatalog) return;
    const timer = setTimeout(() => {
      const q = query.trim();
      if (q === urlQuery) return;
      // The first letters open the results as a new step, further typing only refines it.
      navigate(withQuery(q), { replace: Boolean(urlQuery) });
    }, 250);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- withQuery is made of the values listed
  }, [query, urlQuery, inCatalog, location.pathname, location.search, language, navigate]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const q = query.trim();
    if (inCatalog) {
      // The results of the same query are usually on the screen already (search as you type).
      if (q !== urlQuery) navigate(withQuery(q));
    } else {
      navigate(q ? catalogHref({ q }) : CATALOG_PATH);
    }
    onDone();
  };

  const clear = () => {
    setQuery("");
    if (inCatalog && urlQuery) navigate(withQuery(""), { replace: true });
    input.current?.focus();
  };

  return (
    <>
      <form className="mk-search__form" role="search" onSubmit={submit}>
        <SearchIcon size={22} aria-hidden="true" className="mk-search__icon" />
        <input
          ref={input}
          id={id}
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          className="mk-search__input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("header.searchHint")}
          aria-label={t("header.search")}
        />
        {query && (
          <button type="button" className="mk-search__clear" onClick={clear} aria-label={t("header.clearSearch")}>
            <X size={20} aria-hidden="true" />
          </button>
        )}
      </form>
      {!inCatalog && query.trim().length > 1 && <Found query={query.trim()} onDone={onDone} />}
      {!query.trim() && <SeenBefore onDone={onDone} />}
    </>
  );
}

function Found({ query, onDone }: { query: string; onDone: () => void }) {
  const { t } = useLanguage();
  const { data } = useProducts();
  const { series } = useSeries();
  const index = useMemo(
    () => buildSearchIndex(data?.products ?? [], new Map(series.map((s) => [s.id, s.name]))),
    [data, series]
  );
  const found = useMemo(() => searchProducts(index, query), [index, query]);
  if (!data) return null;

  if (found.length === 0) {
    return (
      <p className="mk-search__found mk-search__none" role="status">
        {t("header.nothingFound")}
      </p>
    );
  }

  return (
    <div className="mk-search__found">
      {found.slice(0, SHOWN).map((product) => (
        <FoundModel key={product.slug} product={product} onDone={onDone} />
      ))}
      <Link to={catalogHref({ q: query })} className="mk-search__all" onClick={onDone}>
        {t("header.allFound", { count: found.length })}
      </Link>
    </div>
  );
}

function FoundModel({ product, onDone }: { product: ProductData; onDone: () => void }) {
  const { language } = useLanguage();
  const { seriesBySlug } = useSeries();
  const [variant] = activeVariants(product);
  const wide = window.innerWidth > 860;
  return (
    <Link to={`/product/${product.slug}`} className="mk-search__item" onClick={onDone}>
      <span className="mk-search__pic">
        <ProductPicture product={product} size={variant?.size} sku={variant?.sku} maxWidth={wide ? 180 : 62} maxHeight={wide ? 118 : 62} />
      </span>
      <span className="mk-search__name">
        {nameWithSeries(productName(product, language), seriesBySlug(productSeries(product))?.name ?? "")}
        {variant?.size && <span className="mk-num">{variant.size.replace(/\*/g, " × ")}</span>}
      </span>
    </Link>
  );
}

function SeenBefore({ onDone }: { onDone: () => void }) {
  const { t } = useLanguage();
  const { data } = useProducts();
  const entries = useRecentlyViewed();
  const seen = entries.flatMap(({ slug }) => data?.products.find((p) => p.slug === slug) ?? []).slice(0, SHOWN);
  if (seen.length === 0) return null;
  return (
    <section className="mk-search__found" aria-label={t("catalog.recentlyViewed")}>
      <p className="mk-search__title">
        {t("catalog.recentlyViewed")}
        <button type="button" onClick={clearRecentlyViewed}>
          {t("catalog.clearRecent")}
        </button>
      </p>
      {seen.map((product) => (
        <FoundModel key={product.slug} product={product} onDone={onDone} />
      ))}
    </section>
  );
}
