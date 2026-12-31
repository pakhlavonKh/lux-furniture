import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { NoIndex } from "@/components/SEO";
import { useLanguage } from "@/contexts/useLanguageHook";

const NotFound = () => {
  const location = useLocation();
  const { t } = useLanguage();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <Layout>
      <NoIndex />
      <section className="mk-page-offset mk-container" style={{ textAlign: "center", paddingTop: "9rem", paddingBottom: "6rem" }}>
        <h1 className="mk-h1" style={{ marginBottom: "0.75rem" }}>{t("errors.notFound")}</h1>
        <p className="mk-lead" style={{ margin: "0 auto 1.5rem" }}>{t("errors.notFoundDesc")}</p>
        <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap" }}>
          <Link to="/" className="mk-btn mk-btn--primary">
            {t("navigation.catalog")}
          </Link>
          <Link to="/series" className="mk-btn mk-btn--outline">
            {t("navigation.series")}
          </Link>
        </div>
      </section>
    </Layout>
  );
};

export default NotFound;
