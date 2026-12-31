import { loadStaticProducts } from "@/data/staticCatalog";
import { furnitureTypes } from "@/data/furnitureTypes";
import { buildSearchIndex, searchProducts } from "@/lib/search";

const products = loadStaticProducts();
const index = buildSearchIndex(products);
const find = (query: string) => searchProducts(index, query);
const inSeries = (id: string) => products.filter((p) => p.collections?.includes(id));
const inType = (id: string) => {
  const { subcategories } = furnitureTypes.find((t) => t.id === id)!;
  return products.filter((p) => subcategories.includes(p.subcategory || ""));
};
/** Every expected product is found; there may be more. */
const expectAll = (query: string, expected: typeof products) => {
  expect(expected.length, query).toBeGreaterThan(0);
  const found = new Set(find(query).map((p) => p.slug));
  expect(expected.filter((p) => !found.has(p.slug)).map((p) => p.slug), query).toEqual([]);
};

describe("catalogue search", () => {
  it("finds a series by the name on the site, whatever its id is", () => {
    // The id of EUCLID is misspelled as "ueclid" in the data.
    for (const query of ["euclid", "EUCLID", "евклид"]) expectAll(query, inSeries("ueclid"));
    for (const query of ["new line", "newline", "New-Line"]) expectAll(query, inSeries("new-line"));
    for (const query of ["art vision", "artvision"]) expectAll(query, inSeries("art-vision"));
    for (const query of ["alto", "альто"]) expectAll(query, inSeries("alto"));
  });

  it("understands plural and case endings in all three languages", () => {
    for (const query of ["стол", "столы", "столов", "stol", "stollar", "desks"]) expectAll(query, inType("desks"));
    for (const query of ["шкаф", "шкафы", "шкафов", "shkaflar"]) {
      expectAll(query, [...inType("document-cabinets"), ...inType("wardrobes")]);
    }
    expectAll("кровати", inType("beds"));
    expectAll("тумбы мобильные", inType("mobile-pedestals"));
  });

  it("needs every word of the query, in any order", () => {
    const tables = inSeries("alto").filter((p) => /^стол/i.test(p.name.ru));
    expect(tables.length).toBeGreaterThan(1);
    for (const query of ["стол alto", "альто столы"]) {
      expectAll(query, tables);
      expect(find(query).every((p) => p.collections?.includes("alto"))).toBe(true);
    }
    expect(find("стол qwerty")).toEqual([]);
  });

  it("finds an article number and a size", () => {
    const sample = products.find((p) => p.variants[0].sku.startsWith("OFF-"))!;
    const { sku } = sample.variants[0];
    expect(find(sku)[0].slug).toBe(sample.slug);
    expect(find(sku.split("-").pop()!).map((p) => p.slug)).toContain(sample.slug);
    const wide = find("стол 1600");
    expect(wide.length).toBeGreaterThan(0);
    expect(wide.every((p) => p.variants.some((v) => /1600/.test(`${v.size} ${v.sku}`)))).toBe(true);
  });

  it("lists exact names before products of the same kind", () => {
    const found = find("столы");
    const named = found.map((p) => /стол/i.test(p.name.ru));
    expect(named.indexOf(false)).toBeGreaterThan(20);
  });

  it("ignores empty queries and service words", () => {
    expect(find("  ")).toHaveLength(products.length);
    expectAll("стол для переговоров", inType("conference-tables").filter((p) => /переговор/i.test(p.name.ru)));
  });
});
