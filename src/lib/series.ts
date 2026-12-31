// src/lib/series.ts — furniture series shown on the site: the ones known to the storefront
// (catalogStructure.ts: covers, translated names) plus everything added in the admin panel.
import { getNestedTranslation, getTranslations, type Language } from "@/contexts/LanguageContext";
import { resolveMediaUrl, type Collection } from "@/lib/api";
import { collectionCover, collectionGallery, collections } from "@/lib/catalog";

export interface Series {
  id: string;
  slug: string;
  name: string;
  /** Written in the admin panel; empty when nobody has written it. */
  description: string;
  cover?: string;
  gallery: string[];
  order: number;
}

/** Series created without an order number go after the numbered ones. */
const LAST = 10_000;

/**
 * @param records collections from the API; undefined while they are loading or the API is down —
 *                then only the built-in series are known.
 */
export function mergeSeries(records: Collection[] | undefined, language: Language): Series[] {
  const byName = new Map((records ?? []).map((record) => [record.name, record]));
  const builtIn = new Set(collections.map((c) => c.id));

  const toSeries = (slug: string, fallbackName: string, order: number): Series => {
    const record = byName.get(slug);
    const uploaded = resolveMediaUrl(record?.image?.url);
    const cover = uploaded || collectionCover(slug);
    const gallery = collectionGallery(slug);
    return {
      id: slug,
      slug,
      name: record?.displayName || fallbackName,
      description: record?.description || "",
      cover,
      gallery: uploaded ? [uploaded, ...gallery] : gallery,
      order: record?.order || order,
    };
  };

  return [
    ...collections.map((c) =>
      toSeries(c.id, getNestedTranslation(getTranslations(language), c.nameKey, c.id.toUpperCase()), c.displayOrder)
    ),
    ...(records ?? []).filter((r) => !builtIn.has(r.name)).map((r) => toSeries(r.name, r.name, LAST)),
  ]
    .filter((series) => byName.get(series.id)?.isActive !== false)
    .sort((a, b) => a.order - b.order);
}
