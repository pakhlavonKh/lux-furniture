// src/pages/Home.tsx — furniture made to the customer's size: a desk to pull, a series and all types
// in one scale, furnished rooms, the factory, and a form for a floor plan.
import { Navigate, useLocation } from "react-router-dom";
import { RequestForm } from "@/components/common/RequestForm";
import { RecentlyViewedSection } from "@/components/catalog/RecentlyViewedSection";
import { Discounts } from "@/components/home/Discounts";
import { Factory } from "@/components/home/Factory";
import { HeroDesk } from "@/components/home/HeroDesk";
import { News } from "@/components/home/News";
import { Rooms } from "@/components/home/Rooms";
import { SeriesRow } from "@/components/home/SeriesRow";
import { TypesGrid } from "@/components/home/TypesGrid";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { useLanguage } from "@/contexts/useLanguageHook";
import { CATALOG_PARAMS, CATALOG_PATH } from "@/lib/catalogUrl";
import { pageSeo } from "@/lib/seo";
import { TELEGRAM_MANAGER } from "@/lib/site";
import "./home.css";

export default function Home() {
  const { t } = useLanguage();
  const { search } = useLocation();

  // The catalogue used to live on this page: "/?type=desks" still leads to the desks.
  const params = new URLSearchParams(search);
  if (CATALOG_PARAMS.some((name) => params.has(name))) {
    return <Navigate to={{ pathname: CATALOG_PATH, search }} replace />;
  }

  return (
    <Layout>
      <SEO {...pageSeo("/", t)} />
      <HeroDesk />
      <SeriesRow />
      <TypesGrid />
      <Discounts />
      <RecentlyViewedSection />
      <Rooms />
      <Factory />

      <section id="business" className="mk-container mk-section business">
        <div>
          <h2 className="mk-h2">{t("home.planTitle")}</h2>
          <p className="business__text">{t("home.planText")}</p>
          <p className="business__text">
            <a href={TELEGRAM_MANAGER} target="_blank" rel="noreferrer" className="mk-link">
              {t("home.writeTelegram")}
            </a>
          </p>
        </div>
        <RequestForm subject="design-consultation" message={false} withFile submitLabel={t("home.sendPlan")} />
      </section>

      <News />
    </Layout>
  );
}
