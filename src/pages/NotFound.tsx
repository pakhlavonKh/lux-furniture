// src/pages/NotFound.tsx — an address that does not exist.
import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import elephant from "@/assets/scene/elephant.webp";
import { PageHead } from "@/components/common/PageHead";
import { Layout } from "@/components/layout/Layout";
import { NoIndex } from "@/components/SEO";
import { useLanguage } from "@/contexts/useLanguageHook";
import { CATALOG_PATH } from "@/lib/catalogUrl";
import "./info.css";

export default function NotFound() {
  const location = useLocation();
  const { t } = useLanguage();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <Layout>
      <NoIndex />
      <PageHead title={t("errors.notFound")}>
        <p>
          <Link to={CATALOG_PATH} className="mk-btn mk-btn--primary">
            {t("cart.openCatalog")}
          </Link>
        </p>
      </PageHead>
      <img src={elephant} alt="" className="lost" />
    </Layout>
  );
}
