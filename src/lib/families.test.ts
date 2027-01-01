// One picture in the catalogue for the models of one series and one type.
import { loadStaticProducts } from "@/data/staticCatalog";
import { productName, splitName } from "@/lib/catalog";
import { familiesOf, familyOf } from "@/lib/families";
import { modelItem } from "@/lib/gridItems";

const products = loadStaticProducts();

describe("families of models", () => {
  it("hold every model once", () => {
    const families = familiesOf(products);
    expect(families.length).toBeLessThan(products.length / 2);
    expect(families.flatMap((f) => f.products.map((p) => p.slug)).sort()).toEqual(products.map((p) => p.slug).sort());
    for (const { series, type, products: models } of families) {
      if (models.length === 1) continue;
      expect(series).toBeTruthy();
      expect(type).toBeTruthy();
      expect(models.every((p) => p.collections?.[0] === series)).toBe(true);
    }
  });

  it("are found from any of their models; a model without a series is alone", () => {
    const cabinet = products.find((p) => p.slug === "shkaf-dlya-dokumentov-nisha-2-dveri-alto-42")!;
    expect(familyOf(products, cabinet)).toHaveLength(9);
    const alone = products.find((p) => !p.collections?.length)!;
    expect(familyOf(products, alone)).toEqual([alone]);
    // The list has not arrived yet.
    expect(familyOf([], cabinet)).toEqual([cabinet]);
  });
});

describe("a name under a picture", () => {
  it("is divided into what it is and which one of its kind", () => {
    expect(splitName("Шкаф офисный (ниша, 2 двери)")).toEqual({ name: "Шкаф офисный", detail: "ниша, 2 двери" });
    expect(splitName("Стол с тумбой")).toEqual({ name: "Стол с тумбой", detail: "" });
    expect(splitName("Кровать двуспальная с мягкой обивкой и 2 выдвижными ящиками")).toEqual({
      name: "Кровать двуспальная",
      detail: "с мягкой обивкой и 2 выдвижными ящиками",
    });
  });

  it("loses no word and is short enough for a tile", () => {
    for (const product of products) {
      const { name, note } = modelItem(product, "ru", "ALTO");
      const words = (text: string): string[] => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
      const shown = words(`${name} ${note}`);
      expect(words(productName(product, "ru")).every((word) => shown.includes(word)), name).toBe(true);
      expect(name.length, name).toBeLessThan(44);
    }
  });
});
