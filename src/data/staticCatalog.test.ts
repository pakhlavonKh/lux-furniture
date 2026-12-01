import { loadStaticProducts } from "@/data/staticCatalog";
import { isOrderableId } from "@/lib/catalog";

describe("offline catalog", () => {
  it("contains the whole catalog with names in all languages", () => {
    const products = loadStaticProducts();
    expect(products.length).toBeGreaterThan(250);
    for (const p of products) {
      expect(p.name.ru).toBeTruthy();
      expect(p.name.en).toBeTruthy();
      expect(p.name.uz).toBeTruthy();
      expect(p.variants.length).toBeGreaterThan(0);
      expect(isOrderableId(p._id)).toBe(false);
    }
    expect(new Set(products.map((p) => p.slug)).size).toBe(products.length);
  });
});
