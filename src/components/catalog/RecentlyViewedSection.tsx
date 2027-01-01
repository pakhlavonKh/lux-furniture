// src/components/catalog/RecentlyViewedSection.tsx — models the customer has already looked at, in
// one scale.
import { useMemo } from "react";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useProducts } from "@/hooks/useCatalog";
import { clearRecentlyViewed, useRecentlyViewed } from "@/lib/recentlyViewed";
import { pieceOf, type LineupPiece } from "@/lib/lineup";
import { Lineup } from "./Lineup";
import "./catalog.css";

export function RecentlyViewedSection({ excludeSlug }: { excludeSlug?: string }) {
  const { t } = useLanguage();
  const entries = useRecentlyViewed(excludeSlug);
  const { data } = useProducts();

  const pieces = useMemo<LineupPiece[]>(() => {
    const bySlug = new Map((data?.products ?? []).map((p) => [p.slug, p]));
    return entries.flatMap(({ slug }) => {
      const product = bySlug.get(slug);
      return product ? pieceOf(product) : [];
    });
  }, [data, entries]);

  if (pieces.length === 0) return null;

  return (
    <section className="recent" aria-label={t("catalog.recentlyViewed")}>
      <div className="mk-container mk-section__head">
        <h2 className="mk-h2 mk-h2--small">{t("catalog.recentlyViewed")}</h2>
        <button type="button" className="mk-link" onClick={() => clearRecentlyViewed()}>
          {t("catalog.clearRecent")}
        </button>
      </div>
      <Lineup pieces={pieces} scale={0.12} label={t("catalog.recentlyViewed")} ruler={false} />
    </section>
  );
}
