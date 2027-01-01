// src/components/home/SeriesRow.tsx — one series in one scale; any other can be chosen from the list.
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Lineup } from "@/components/catalog/Lineup";
import { CustomSelect } from "@/components/common/CustomSelect";
import { DecorPicker } from "@/components/scene/DecorPicker";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useProducts } from "@/hooks/useCatalog";
import { usePlural } from "@/hooks/usePlural";
import { useSeries } from "@/hooks/useSeries";
import { useSeriesCount } from "@/hooks/useSeriesCount";
import { catalogHref } from "@/lib/catalogUrl";
import { lineupOf } from "@/lib/lineup";

const SHOWN_FIRST = "alto";
/** A row of one or two models shows nothing. */
const ENOUGH = 3;

export function SeriesRow() {
  const { t } = useLanguage();
  const plural = usePlural();
  const { data } = useProducts();
  const { series } = useSeries();
  const [chosen, setChosen] = useState(SHOWN_FIRST);
  const seriesCount = useSeriesCount();

  const rows = useMemo(() => {
    const products = data?.products ?? [];
    return new Map(
      series
        .map((s) => [s.id, lineupOf(products.filter((p) => p.collections?.includes(s.id)))] as const)
        .filter(([, pieces]) => pieces.length >= ENOUGH)
    );
  }, [data, series]);

  const id = rows.has(chosen) ? chosen : [...rows.keys()][0];
  const pieces = (id && rows.get(id)) || [];
  const current = series.find((s) => s.id === id) ?? series.find((s) => s.id === SHOWN_FIRST);
  const name = current?.name ?? "ALTO";

  return (
    <section id="series" className="home-series">
      <div className="mk-container mk-section__head">
        <h2 className="mk-h2 home-series__title">{t("home.seriesTitle", { series: name })}</h2>
        <p className="mk-section__aside">{t("home.seriesText")}</p>
      </div>

      {pieces.length > 0 ? (
        <Lineup key={id} pieces={pieces} label={t("home.seriesRail", { series: name })} elephant />
      ) : (
        <div className="home-series__wait" />
      )}

      <div className="mk-container home-series__foot">
        {rows.size > 1 && id && (
          <CustomSelect
            value={id}
            onChange={setChosen}
            ariaLabel={t("common.series")}
            className="is-chosen"
            options={series.filter((s) => rows.has(s.id)).map((s) => ({ value: s.id, label: s.name }))}
          />
        )}
        <DecorPicker labelled />
        <div className="home-series__links">
          <Link to={catalogHref({ type: "document-cabinets" })} className="mk-link">
            {t("home.fitWall")}
          </Link>
          <Link to="/series" className="mk-link">
            {plural("home.allSeries", seriesCount)}
          </Link>
        </div>
      </div>
    </section>
  );
}
