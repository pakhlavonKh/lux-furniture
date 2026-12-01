// src/pages/Index.tsx — showcase page.
import { useMemo } from "react";
import { Layout } from "@/components/layout/Layout";
import { Hero } from "@/components/home/Hero";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { Collections } from "@/components/home/Collections";
import { News } from "@/components/home/News";
import { Discounts } from "@/components/home/Discounts";
import { SEO } from "@/components/SEO";
import { useDiscounts, useProducts } from "@/hooks/useCatalog";
import { collectionCover, collections } from "@/lib/catalog";
import heroImage from "@/assets/hero-living-room.jpg";

const Index = () => {
  const { data } = useProducts();
  const { discounts } = useDiscounts();

  // Products marked "featured" in the admin panel; otherwise products that have photos.
  const featured = useMemo(() => {
    const products = data?.products ?? [];
    const flagged = products.filter((p) => p.isFeatured);
    const withPhotos = products.filter((p) => (p.images?.length ?? 0) > 0);
    return (flagged.length > 0 ? flagged : withPhotos).slice(0, 8);
  }, [data]);

  // Series that have a cover photo and at least one product.
  const showcaseCollections = useMemo(() => {
    const used = new Set((data?.products ?? []).flatMap((p) => p.collections ?? []));
    return collections.filter((c) => collectionCover(c.slug) && (used.size === 0 || used.has(c.id)));
  }, [data]);

  return (
    <>
      <SEO
        title="Manaku | Premium Furniture Collection"
        description="Exclusive luxury furniture collection. Handcrafted pieces for refined living spaces. Discover exceptional design and uncompromising quality."
        url="https://lux-furniture-demo.netlify.app/showcase"
      />
      <Layout>
        <Hero heroImage={heroImage} />
        <Discounts />
        <FeaturedProducts products={featured} discounts={discounts} />
        <News />
        <Collections collections={showcaseCollections} />
      </Layout>
    </>
  );
};

export default Index;
