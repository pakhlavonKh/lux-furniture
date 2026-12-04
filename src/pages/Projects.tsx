// src/pages/Projects.tsx — "Our Projects" showcase page.
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { OrderRequestModal } from "@/components/common/OrderRequestModal";
import { useLanguage } from "@/contexts/useLanguageHook";
import { OUR_PROJECTS } from "@/data/mockFrontendData";
import { localized } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";
import { cn } from "@/lib/utils";
import "./home.css";

export default function Projects() {
  const { t, language } = useLanguage();
  const [cityFilter, setCityFilter] = useState<string>("");
  const [quoteOpen, setQuoteOpen] = useState(false);

  const cities = Array.from(new Set(OUR_PROJECTS.map((p) => localized(p.city, language))));
  const filtered = cityFilter
    ? OUR_PROJECTS.filter((p) => localized(p.city, language) === cityFilter)
    : OUR_PROJECTS;

  return (
    <Layout>
      <SEO
        title={`${t("home.sections.projectsTitle")} | Manaku`}
        description={t("home.sections.projectsSubtitle")}
        url={`${SITE_URL}/projects`}
      />

      <section className="mk-page-offset mk-container">
        <nav className="pbreadcrumb" aria-label="breadcrumb">
          <Link to="/">{t("breadcrumb.catalog")}</Link>
          <span aria-hidden="true">/</span>
          <span>{t("home.sections.projectsTitle")}</span>
        </nav>

        <header className="mk-section__head mk-section__head--row">
          <div>
            <h1 className="mk-h1">{t("home.sections.projectsTitle")}</h1>
            <p className="mk-lead" style={{ marginTop: "0.5rem" }}>
              {t("home.sections.projectsSubtitle")}
            </p>
          </div>
          <button type="button" className="mk-btn mk-btn--primary" onClick={() => setQuoteOpen(true)}>
            {t("hero.requestQuote")}
          </button>
        </header>

        <nav className="chips" style={{ marginBottom: "1.5rem" }} aria-label="City filter">
          <button
            type="button"
            className={cn("chip", !cityFilter && "chip--active")}
            onClick={() => setCityFilter("")}
          >
            {t("catalog.all")}
          </button>
          {cities.map((city) => (
            <button
              key={city}
              type="button"
              className={cn("chip", cityFilter === city && "chip--active")}
              onClick={() => setCityFilter(city)}
            >
              {city}
            </button>
          ))}
        </nav>

        <div className="mk-grid mk-grid--3">
          {filtered.map((project) => (
            <article key={project.id} className="mk-project-card">
              <div className="mk-project-card__media">
                <img src={project.image} alt={localized(project.title, language)} loading="lazy" />
              </div>
              <div className="mk-project-card__body">
                <div className="mk-project-card__meta">
                  <span className="mk-badge mk-badge--teal">{localized(project.clientType, language)}</span>
                  <span className="mk-badge mk-badge--neutral">{localized(project.city, language)}</span>
                </div>
                <h3>{localized(project.title, language)}</h3>
                <p>{localized(project.scope, language)}</p>
                <div style={{ marginTop: "auto", paddingTop: "0.65rem" }}>
                  <Link
                    to={`/series/${project.seriesSlug}`}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.35rem",
                      fontSize: "0.84rem",
                      fontWeight: 600,
                      color: "var(--mk-primary)",
                    }}
                  >
                    {t("catalog.openSeries")} <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <OrderRequestModal isOpen={quoteOpen} onClose={() => setQuoteOpen(false)} />
    </Layout>
  );
}
