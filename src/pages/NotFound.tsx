// src/pages/NotFound.tsx — an address that does not exist, measured like everything else here.
import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import elephant from "@/assets/scene/elephant.webp";
import { Layout } from "@/components/layout/Layout";
import { BigNumber } from "@/components/scene/BigNumber";
import { NoIndex } from "@/components/SEO";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useElementWidth } from "@/hooks/useElementWidth";
import { CATALOG_PATH } from "@/lib/catalogUrl";
import "./home.css";
import "./info.css";

export default function NotFound() {
  const location = useLocation();
  const { t } = useLanguage();
  const [stage, width] = useElementWidth<HTMLDivElement>(1320);

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  const length = Math.min(width, 1100);
  const digits = Math.max(120, Math.min(300, length * 0.3));

  return (
    <Layout>
      <NoIndex />
      <section className="mk-scene mk-container">
        <div ref={stage} className="lost__stage" style={{ height: digits + 120 }}>
          <BigNumber value={404} length={length} size={digits} style={{ left: 0, bottom: 52 }} />
          <span className="lost__floor" style={{ bottom: 36 }} />
          <img
            src={elephant}
            alt=""
            className="hero__elephant"
            style={{ right: 0, bottom: 20, width: Math.min(190, width * 0.34) }}
          />
        </div>
        <div className="mk-stack lost__text">
          <h1 className="mk-h2">{t("errors.notFound")}</h1>
          <p className="mk-lead">{t("errors.notFoundDesc")}</p>
          <div className="mk-row">
            <Link to={CATALOG_PATH} className="mk-btn mk-btn--scene">
              {t("nav.catalog")}
            </Link>
            <Link to="/series" className="mk-btn mk-btn--scene-line">
              {t("nav.series")}
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
