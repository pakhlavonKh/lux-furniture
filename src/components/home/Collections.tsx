// src/components/home/Collections.tsx — Classic Showcase editorial series grid on teal ground.
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/contexts/useLanguageHook";
import type { CatalogCollection } from "@/data/catalogStructure";
import { collectionCover, localized } from "@/lib/catalog";
import { getSeriesProfile } from "@/data/catalogueConfig";

interface CollectionsProps {
  collections: CatalogCollection[];
}

export function Collections({ collections }: CollectionsProps) {
  const { t, language } = useLanguage();

  return (
    <section className="sh-collections">
      <div className="mk-container">
        <div className="sh-collections__head">
          <h2>{t("home.sections.seriesTitle")}</h2>
          <p>{t("home.sections.seriesSubtitle")}</p>
        </div>

        <div className="sh-collections__grid">
          {collections.map((collection) => {
            const name = t(collection.nameKey);
            const profile = getSeriesProfile(collection.slug);
            const desc = profile ? localized(profile.intro, language) : "";

            return (
              <Link
                key={collection.id}
                to={`/series/${collection.slug}`}
                className="collection-card group sh-collection-tile"
              >
                <img src={collectionCover(collection.slug)} alt={name} loading="lazy" />
                <div className="sh-collection-tile__scrim" />

                <div className="sh-collection-tile__content">
                  <div>
                    <h3>{name}</h3>
                    {desc && <p>{desc}</p>}
                  </div>
                  <span className="sh-collection-tile__arrow" aria-hidden="true">
                    <ArrowUpRight size={19} />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        <div className="sh-collections__footer">
          <Link to="/series" className="mk-btn mk-btn--ghost-light">
            {t("home.sections.allSeriesLink")}
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
          <Link to="/projects" className="mk-btn mk-btn--white">
            {t("home.sections.projectsTitle")}
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
