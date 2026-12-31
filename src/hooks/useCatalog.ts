// src/hooks/useCatalog.ts
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ApiError,
  getAllDiscounts,
  getAllNews,
  getApiProductBySlug,
  getApiProducts,
  type Discount,
  type ProductData,
} from "@/lib/api";
import { featuredFirst, type CatalogSource } from "@/lib/catalog";

export interface CatalogResult {
  products: ProductData[];
  source: CatalogSource;
}

const PRODUCTS_KEY = ["catalog", "products"] as const;

async function loadStatic(): Promise<ProductData[]> {
  const { loadStaticProducts } = await import("@/data/staticCatalog");
  return loadStaticProducts();
}

/** The API is down/unreachable (not "you asked for something that does not exist"). */
const isUnavailable = (error: unknown) =>
  !(error instanceof ApiError) || error.isUnavailable;

async function fetchCatalog(): Promise<CatalogResult> {
  try {
    // "active" matters for a signed-in admin: the API would add hidden products to the shop.
    const products = await getApiProducts({ active: true });
    if (products.length > 0) return { products: featuredFirst(products), source: "api" };
    // An empty catalog is never valid for the shop (e.g. the database was not seeded).
    console.warn("Catalog API returned no products, showing the bundled catalog");
  } catch (error) {
    if (!isUnavailable(error)) throw error;
    console.warn("Catalog API unavailable, showing the bundled catalog", error);
  }
  return { products: await loadStatic(), source: "static" };
}

/** All active products. Falls back to the bundled catalog if the API is unreachable or empty. */
export function useProducts() {
  return useQuery({
    queryKey: PRODUCTS_KEY,
    queryFn: fetchCatalog,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}

/** One product by slug. Uses the cached list when the shopper comes from the catalog. */
export function useProduct(slug: string | undefined) {
  const queryClient = useQueryClient();
  const loadCatalog = () =>
    queryClient.fetchQuery({ queryKey: PRODUCTS_KEY, queryFn: fetchCatalog, staleTime: 5 * 60 * 1000 });

  return useQuery({
    queryKey: ["catalog", "product", slug],
    enabled: Boolean(slug),
    staleTime: 5 * 60 * 1000,
    retry: 1,
    initialData: () => {
      const cached = queryClient.getQueryData<CatalogResult>(PRODUCTS_KEY);
      const product = cached?.products.find((p) => p.slug === slug);
      return product ? { product, source: cached!.source } : undefined;
    },
    queryFn: async (): Promise<{ product: ProductData | null; source: CatalogSource }> => {
      const fromCatalog = (catalog: CatalogResult) => ({
        product: catalog.products.find((p) => p.slug === slug) || null,
        source: catalog.source,
      });

      const cached = queryClient.getQueryData<CatalogResult>(PRODUCTS_KEY);
      if (cached?.source === "static") return fromCatalog(cached);

      try {
        return { product: await getApiProductBySlug(slug!), source: "api" };
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          // Either the product really is gone, or the API is up but has no catalog yet
          // (the list then comes from the bundled catalog): the catalog query decides.
          return fromCatalog(await loadCatalog());
        }
        if (!isUnavailable(error)) throw error;
        return { product: (await loadStatic()).find((p) => p.slug === slug) || null, source: "static" };
      }
    },
  });
}

/** Discounts that apply right now. Empty when the API is unavailable. */
export function useDiscounts() {
  const query = useQuery({
    queryKey: ["catalog", "discounts"],
    queryFn: () => getAllDiscounts(true),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
  return { ...query, discounts: (query.data || []) as Discount[] };
}

/** Published news. Empty when there are none or the API is unavailable. */
export function useNews() {
  return useQuery({
    queryKey: ["news"],
    queryFn: () => getAllNews(true),
    staleTime: 10 * 60 * 1000,
    retry: 1,
  });
}
