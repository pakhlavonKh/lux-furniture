// src/pages/RoomsPage.tsx — furnished rooms, one under another. Each is made of catalogue models and
// goes into the calculation as a whole.
import { Link } from "react-router-dom";
import { RoomScene } from "@/components/home/Rooms";
import { RequestForm } from "@/components/common/RequestForm";
import { PageHead } from "@/components/common/PageHead";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { useLanguage } from "@/contexts/useLanguageHook";
import { ROOMS } from "@/data/rooms";
import { useProducts } from "@/hooks/useCatalog";
import { useSeries } from "@/hooks/useSeries";
import { nameWithSeries, productName, productSeries } from "@/lib/catalog";
import { decorById } from "@/lib/decor";
import { pageSeo } from "@/lib/seo";
import "./home.css";
import "./info.css";

export default function RoomsPage() {
  const { t, language } = useLanguage();
  const { data } = useProducts();
  const { seriesBySlug } = useSeries();

  return (
    <Layout>
      <SEO {...pageSeo("/rooms", t)} />
      <PageHead title={t("home.roomsTitle")} text={t("rooms.lead")} />
      {ROOMS.map((room) => {
        const { scene, ink } = decorById(room.decor);
        const pieces = room.pieces.flatMap((piece) => {
          const product = data?.products.find((p) => p.slug === piece.slug);
          return product ? [{ product, quantity: piece.quantity }] : [];
        });
        return (
          <section key={room.id} id={room.id} className="rooms rooms--page" style={{ background: scene, color: ink }}>
            <h2 className="mk-container mk-h2">{t(`rooms.${room.id}.name`)}</h2>
            <RoomScene room={room}>
              {pieces.length > 0 && (
                <ul className="rooms__pieces">
                  {pieces.map(({ product, quantity }) => (
                    <li key={product.slug}>
                      <Link to={`/product/${product.slug}`}>
                        {nameWithSeries(
                          productName(product, language),
                          seriesBySlug(productSeries(product))?.name ?? ""
                        )}
                      </Link>
                      {quantity > 1 && <span className="mk-num"> × {quantity}</span>}
                    </li>
                  ))}
                </ul>
              )}
            </RoomScene>
          </section>
        );
      })}

      <section className="mk-container mk-section business">
        <div>
          <h2 className="mk-h2">{t("home.planTitle")}</h2>
          <p className="business__text">{t("home.planText")}</p>
        </div>
        <RequestForm subject="design-consultation" message={false} withFile submitLabel={t("home.sendPlan")} />
      </section>
    </Layout>
  );
}
