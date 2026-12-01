import { subcategories } from "@/data/catalogStructure";
import { furnitureTypes, typeOfSubcategory } from "@/data/furnitureTypes";
import en from "@/locales/en.json";
import ru from "@/locales/ru.json";
import uz from "@/locales/uz.json";
import { pluralCategory } from "@/lib/format";

describe("furniture types", () => {
  it("cover every catalog subcategory exactly once", () => {
    for (const sub of subcategories) {
      const owners = furnitureTypes.filter((t) => t.subcategories.includes(sub.id));
      expect(owners.map((t) => t.id), sub.id).toHaveLength(1);
    }
    const known = new Set(subcategories.map((s) => s.id));
    for (const type of furnitureTypes) {
      for (const sub of type.subcategories) expect(known.has(sub), `${type.id} → ${sub}`).toBe(true);
    }
    expect(typeOfSubcategory("office-desks")?.id).toBe("desks");
    expect(typeOfSubcategory("home-desks")?.id).toBe("desks");
  });

  it("have names in every language", () => {
    for (const dict of [en, ru, uz] as Array<{ furnitureTypes: Record<string, string> }>) {
      for (const type of furnitureTypes) expect(dict.furnitureTypes[type.id], type.id).toBeTruthy();
    }
  });

  it("pick the right Russian plural form for product counts", () => {
    expect([1, 2, 5, 21, 22, 25, 61].map((n) => pluralCategory(n, "ru"))).toEqual([
      "one", "few", "many", "one", "few", "many", "one",
    ]);
    const forms = (ru as { catalog: { countProducts: Record<string, string> } }).catalog.countProducts;
    expect(forms.one).toContain("товар");
    expect(forms.many).toContain("товаров");
  });
});
