// src/pages/RoomsPage.tsx — five furnished rooms, each on a screen of its own.
import { PlanForm } from "@/components/home/PlanForm";
import { RoomScreen } from "@/components/home/RoomScreen";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { useLanguage } from "@/contexts/useLanguageHook";
import { ROOMS } from "@/data/rooms";
import { pageSeo } from "@/lib/seo";
import "./home.css";
import "./rooms-page.css";

export default function RoomsPage() {
  const { t } = useLanguage();
  return (
    <Layout over>
      <SEO {...pageSeo("/rooms", t)} />
      <h1 className="mk-visually-hidden">{t("home.roomsTitle")}</h1>
      {ROOMS.map((room, index) => (
        <RoomScreen key={room.id} room={room} first={index === 0} />
      ))}
      <PlanForm />
    </Layout>
  );
}
