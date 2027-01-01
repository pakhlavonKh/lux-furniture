// src/pages/Home.tsx — one thought to a screen: furniture of any size, the rooms it is for, its
// colours, the factory, and a telephone number to leave.
import { Navigate, useLocation } from "react-router-dom";
import { Colours } from "@/components/home/Colours";
import { Discounts } from "@/components/home/Discounts";
import { FactoryLine } from "@/components/home/FactoryLine";
import { Hero } from "@/components/home/Hero";
import { News } from "@/components/home/News";
import { PlanForm } from "@/components/home/PlanForm";
import { RoomTiles } from "@/components/home/RoomTiles";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { useLanguage } from "@/contexts/useLanguageHook";
import { CATALOG_PARAMS, CATALOG_PATH } from "@/lib/catalogUrl";
import { pageSeo } from "@/lib/seo";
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
    <Layout over>
      <SEO {...pageSeo("/", t)} />
      <Hero />
      <RoomTiles />
      <Discounts />
      <Colours />
      <FactoryLine />
      <PlanForm />
      <News />
    </Layout>
  );
}
