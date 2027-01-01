// src/pages/CollectionDetail.tsx — one series: its name, one sentence, and what there is in it, a
// picture for each type of furniture. The rest of the text is folded.
import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CatalogEmpty, CatalogError, ProductGridSkeleton } from "@/components/catalog/CatalogStates";
import { MeetingTables } from "@/components/catalog/MeetingTables";
import { ModelGrid } from "@/components/catalog/ModelGrid";
import { Fold } from "@/components/common/Fold";
import { OrderRequestModal } from "@/components/common/OrderRequestModal";
import { PageHead } from "@/components/common/PageHead";
import { Layout } from "@/components/layout/Layout";
import { DecorPicker } from "@/components/scene/DecorPicker";
import { NoIndex, SEO } from "@/components/SEO";
import { useLanguage } from "@/contexts/useLanguageHook";
import { getAssortmentGroupForSeries } from "@/data/catalogueConfig";
import { getSeriesProfile } from "@/data/seriesProfiles";
import { useDiscounts, useProducts } from "@/hooks/useCatalog";
import { usePlural } from "@/hooks/usePlural";
import { useSeries } from "@/hooks/useSeries";
import { localized } from "@/lib/catalog";
import { catalogHref } from "@/lib/catalogUrl";
import { useDecor } from "@/lib/decor";
import { familiesOf } from "@/lib/families";
import { modelItem, type GridItem } from "@/lib/gridItems";
import { seriesSeo } from "@/lib/seoModels";
import { seriesRows } from "@/lib/seriesFacts";
import "@/components/series/series.css";

/** "ALTO — кабинетная серия для офиса. Двухцветное исполнение…" → "Кабинетная серия для офиса." */
function firstSentence(text: string, name: string): string {
  const [sentence] = text.match(/^.+?[.!?](?=\s|$)/) ?? [text];
  const rest = sentence.startsWith(`${name} — `) ? sentence.slice(name.length + 3) : sentence;
  return rest.charAt(0).toUpperCase() + rest.slice(1);
}

export default function CollectionDetail() {
  const { slug } = useParams();
  const { t, language } = useLanguage();
  const plural = usePlural();
  const decor = useDecor();
  const { data, isLoading, isError, refetch } = useProducts();
  const { discounts } = useDiscounts();
  const { series: allSeries, seriesBySlug, isLoading: seriesLoading } = useSeries();
  const [asking, setAsking] = useState(false);

  const series = seriesBySlug(slug);
  const products = useMemo(
    () => (data?.products ?? []).filter((p) => series && p.collections?.includes(series.id)),
    [data, series]
  );

  if (!series) {
    return (
      <Layout>
        {seriesLoading ? (
          <section className="mk-container series-list series-list--waiting">
            <ProductGridSkeleton />
          </section>
        ) : (
          <>
            <NoIndex />
            <PageHead title={t("collections.notFound")}>
              <p>
                <Link to="/series" className="mk-btn mk-btn--primary">
                  {t("collections.backToCollections")}
                </Link>
              </p>
            </PageHead>
          </>
        )}
      </Layout>
    );
  }

  const families = familiesOf(products);
  // A series of one type has nothing to divide: its models are shown themselves.
  const items: GridItem[] =
    families.length === 1
      ? products.map((product) => modelItem(product, language))
      : families.map((family) => ({
          key: family.key,
          product: family.products[0],
          products: family.products,
          name: family.type ? t(`furnitureTypes.${family.type}`) : series.name,
          note: family.products.length > 1 ? plural("home.models", family.products.length) : undefined,
        }));

  const profile = getSeriesProfile(series.slug);
  const lead = localized(profile?.lead, language);
  const forMeetings =
    getAssortmentGroupForSeries(series.slug) === "conference-reception" &&
    families.some((family) => family.type === "conference-tables");
  const related: GridItem[] = (profile?.relatedSlugs ?? []).flatMap((id) => {
    const other = allSeries.find((s) => s.slug === id);
    const product = other && data?.products.find((p) => p.collections?.includes(other.id));
    return product ? [{ key: other.id, product, name: other.name, href: `/series/${other.slug}` }] : [];
  });

  return (
    <Layout>
      <SEO {...seriesSeo(series, t, language)} />
      <PageHead title={series.name} text={series.description || firstSentence(lead, series.name) || undefined}>
        <DecorPicker />
      </PageHead>

      <section id="products" className="mk-container series-list">
        {series.photo && <img src={series.photo} alt={series.name} className="series-photo series-photo--wide" />}
        {isLoading ? (
          <ProductGridSkeleton />
        ) : isError ? (
          <CatalogError onRetry={() => refetch()} />
        ) : items.length === 0 ? (
          <CatalogEmpty />
        ) : (
          <ModelGrid items={items} discounts={discounts} />
        )}
      </section>

      {forMeetings && <MeetingTables />}

      <section className="mk-container series-folds">
        {profile && profile.about.length > 0 && (
          <Fold title={t("seriesPage.about")}>
            <p>{lead}</p>
            {profile.about.map((paragraph) => (
              <p key={paragraph.ru}>{localized(paragraph, language)}</p>
            ))}
          </Fold>
        )}
        {profile && (
          <Fold id="about" title={t("seriesPage.specifications")}>
            <dl className="mk-rows">
              {seriesRows(profile, t, language).map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </Fold>
        )}
        <button type="button" className="mk-btn mk-btn--primary series-folds__ask" onClick={() => setAsking(true)}>
          {t("seriesPage.requestSeriesQuote")}
        </button>
      </section>

      {related.length > 0 && (
        <section className="mk-container series-list">
          <h2 className="mk-h2 mk-h2--small series-list__title">{t("seriesPage.relatedSeries")}</h2>
          <ModelGrid items={related} />
        </section>
      )}

      <OrderRequestModal
        isOpen={asking}
        onClose={() => setAsking(false)}
        contextSummary={`${t("common.series")} ${series.name}, ${t(`decor.${decor.id}`)}. ${window.location.origin}${catalogHref({ series: series.id })}`}
      />
    </Layout>
  );
}
