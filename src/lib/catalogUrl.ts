// src/lib/catalogUrl.ts — addresses of the catalogue. A type of furniture and an assortment group
// have addresses of their own (/category/desks): they are the ones search engines know. The other
// filters stay in the query.
import { ASSORTMENT_GROUPS } from "@/data/catalogueConfig";
import { typeById } from "@/data/furnitureTypes";

export const CATALOG_PATH = "/catalog";

export interface CatalogFilters {
  type?: string | null;
  group?: string | null;
  room?: string | null;
  series?: string | null;
  discounted?: boolean;
  q?: string | null;
}

/** Query parameters of the catalogue. They used to work on the home page as well: "/?type=desks". */
export const CATALOG_PARAMS = ["type", "group", "room", "series", "discounted", "q", "view"];

export const isCatalogPath = (pathname: string) =>
  pathname === CATALOG_PATH || pathname.startsWith("/category/");

export function catalogHref({ type, group, room, series, discounted, q }: CatalogFilters = {}): string {
  const knownType = typeById(type)?.id;
  const knownGroup = ASSORTMENT_GROUPS.find((g) => g.id === group)?.id;
  const place = knownType ?? knownGroup;
  const params = new URLSearchParams();
  if (knownType && knownGroup) params.set("group", knownGroup);
  if (room) params.set("room", room);
  if (series) params.set("series", series);
  if (discounted) params.set("discounted", "1");
  if (q?.trim()) params.set("q", q.trim());
  const query = params.toString();
  return `${place ? `/category/${place}` : CATALOG_PATH}${query ? `?${query}` : ""}`;
}
